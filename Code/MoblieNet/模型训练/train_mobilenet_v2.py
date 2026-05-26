import torch
import torch.nn as nn
import torch.optim as optim
import torchaudio
from torch.utils.data import Dataset, DataLoader, SubsetRandomSampler
import os
import pandas as pd
from sklearn.model_selection import KFold
from sklearn.preprocessing import LabelEncoder
import swanlab
import random
import numpy as np
from tqdm import tqdm
import torchvision.models as models

# 设置随机种子
def set_seed(seed=42):
    random.seed(seed)
    os.environ['PYTHONHASHSEED'] = str(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed(seed)
        torch.cuda.manual_seed_all(seed)
    torch.backends.cudnn.deterministic = True
    torch.backends.cudnn.benchmark = False

class AudioDataset(Dataset):
    def __init__(self, root_dir, target_sample_rate=44100, segment_length=5, train_mode=True):
        self.root_dir = root_dir
        self.target_sample_rate = target_sample_rate
        self.segment_length = segment_length  # ESC-50标准音频长度为5秒
        self.train_mode = train_mode
        
        # 从文件夹结构构建数据集：仅保留子目录作为类别
        self.classes = [d for d in sorted(os.listdir(root_dir)) 
                        if os.path.isdir(os.path.join(root_dir, d))]
        self.label_encoder = LabelEncoder()
        self.label_encoder.fit(self.classes)
        
        self.file_list = []
        for label in self.classes:
            class_dir = os.path.join(self.root_dir, label)
            for file in os.listdir(class_dir):
                if file.endswith('.wav'):
                    self.file_list.append({
                        'path': os.path.join(class_dir, file),
                        'label': label
                    })
        
        # 音频转换参数
        self.mel_spectrogram = torchaudio.transforms.MelSpectrogram(
            sample_rate=target_sample_rate,
            n_fft=2048,
            win_length=1024,
            hop_length=512,
            n_mels=224  # 适配MobileNet输入尺寸
        )
        self.amplitude_to_db = torchaudio.transforms.AmplitudeToDB()
        
    def __len__(self):
        return len(self.file_list)
    
    def _load_audio(self, path):
        waveform, sample_rate = torchaudio.load(path)
        if sample_rate != self.target_sample_rate:
            resampler = torchaudio.transforms.Resample(
                orig_freq=sample_rate, 
                new_freq=self.target_sample_rate
            )
            waveform = resampler(waveform)
        
        # ESC-50音频固定为5秒，但添加容错处理
        target_samples = self.target_sample_rate * self.segment_length
        if waveform.shape[1] > target_samples:
            if self.train_mode:
                start = random.randint(0, waveform.shape[1] - target_samples)
                waveform = waveform[:, start:start+target_samples]
            else:
                start = (waveform.shape[1] - target_samples) // 2
                waveform = waveform[:, start:start+target_samples]
        else:
            padding = target_samples - waveform.shape[1]
            waveform = torch.nn.functional.pad(waveform, (0, padding))
            
        return waveform

    def __getitem__(self, idx):
        audio_info = self.file_list[idx]
        waveform = self._load_audio(audio_info['path'])
        
        # 转换为梅尔频谱图
        spec = self.mel_spectrogram(waveform)
        spec = self.amplitude_to_db(spec)
        
        # 数据增强
        if self.train_mode:
            # 时间频域掩蔽
            spec = torchaudio.transforms.TimeMasking(time_mask_param=30)(spec)
            spec = torchaudio.transforms.FrequencyMasking(freq_mask_param=15)(spec)
            
            # 随机增益
            if random.random() < 0.5:
                spec *= random.uniform(0.8, 1.2)
            
            # 随机通道翻转（模拟立体声）
            if random.random() < 0.5:
                spec = torch.flip(spec, dims=[0])
        
        # 标准化并调整维度 (C, H, W)
        spec = (spec - spec.mean()) / spec.std()
        spec = spec.repeat(3, 1, 1)  # 复制单通道为三通道
        
        # 调整尺寸适配MobileNet
        spec = nn.functional.interpolate(spec.unsqueeze(0), size=(224, 224), mode='bilinear').squeeze(0)
        
        label = self.label_encoder.transform([audio_info['label']])[0]
        return spec, label

class MobileNetClassifier(nn.Module):
    def __init__(self, num_classes):
        super().__init__()
        self.base_model = models.mobilenet_v3_small(pretrained=True)
        
        # 修改分类器
        self.base_model.classifier[3] = nn.Linear(
            self.base_model.classifier[3].in_features, 
            num_classes
        )
        
    def forward(self, x):
        return self.base_model(x)

def train_model(model, train_loader, val_loader, criterion, optimizer, scheduler, num_epochs, device, fold):
    best_val_acc = 0.0
    os.makedirs('mobilenet_checkpoints_3', exist_ok=True)
    scaler = torch.cuda.amp.GradScaler()
    
    for epoch in range(num_epochs):
        model.train()
        running_loss = 0.0
        correct = 0
        total = 0
        
        # 学习率预热
        if epoch < 5:
            warmup_factor = (epoch + 1) / 5
            for param_group in optimizer.param_groups:
                param_group['lr'] *= warmup_factor
                
        # 训练阶段
        train_loop = tqdm(train_loader, desc=f"Fold {fold} | Epoch {epoch+1}/{num_epochs} [Train]", colour='blue')
        for batch_idx, (inputs, labels) in enumerate(train_loop):
            inputs, labels = inputs.to(device), labels.to(device)
            optimizer.zero_grad()
            
            with torch.cuda.amp.autocast():
                outputs = model(inputs)
                loss = criterion(outputs, labels)
            
            scaler.scale(loss).backward()
            scaler.step(optimizer)
            scaler.update()
            
            running_loss += loss.item()
            _, predicted = outputs.max(1)
            total += labels.size(0)
            correct += predicted.eq(labels).sum().item()
            
            train_loop.set_postfix({
                'loss': f"{running_loss/(batch_idx+1):.4f}",
                'acc': f"{100.*correct/max(total,1):.2f}%",
                'lr': f"{optimizer.param_groups[0]['lr']:.2e}"
            })
        
        # 验证阶段
        model.eval()
        val_loss = 0.0
        val_correct = 0
        val_total = 0
        
        val_loop = tqdm(val_loader, desc=f"Fold {fold} | Epoch {epoch+1}/{num_epochs} [Val]", colour='green')
        with torch.no_grad():
            for batch_idx, (inputs, labels) in enumerate(val_loop):
                inputs, labels = inputs.to(device), labels.to(device)
                outputs = model(inputs)
                loss = criterion(outputs, labels)
                
                val_loss += loss.item()
                _, predicted = outputs.max(1)
                val_total += labels.size(0)
                val_correct += predicted.eq(labels).sum().item()
                
                val_loop.set_postfix({
                    'val_loss': f"{val_loss/(batch_idx+1):.4f}",
                    'val_acc': f"{100.*val_correct/max(val_total,1):.2f}%"
                })
        
        # 记录指标
        epoch_val_acc = 100. * val_correct / max(val_total, 1)
        swanlab.log({
            "train/loss": running_loss / len(train_loader),
            "train/acc": 100. * correct / max(total, 1),
            "val/loss": val_loss / len(val_loader),
            "val/acc": epoch_val_acc,
            "epoch": epoch+1,
            "learning_rate": optimizer.param_groups[0]['lr']
        })
        
        # 保存最佳模型
        if epoch_val_acc > best_val_acc:
            best_val_acc = epoch_val_acc
            save_path = f"/mnt/webdav/mobilenet_checkpoints_3/best_fold{fold}_acc{best_val_acc:.2f}.pth"
            torch.save(model.state_dict(), save_path)
            print(f"\n🔥 Fold {fold} 最佳模型保存: {save_path}")
        
        # 学习率调度
        scheduler.step()

def main():
    set_seed(42)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    
    # 数据集路径
    data_dir = r'/mnt/webdav/luoshijun/ESC-50_animal_sounds_Train'
    
    # 创建完整数据集
    full_dataset = AudioDataset(data_dir, target_sample_rate=44100)
    
    # 交叉验证配置
    k_folds = 5
    kfold = KFold(n_splits=k_folds, shuffle=True)
    
    for fold, (train_idx, val_idx) in enumerate(kfold.split(full_dataset)):
        swanlab.init(
            project="AnimalSound-MobileNet",
            experiment_name=f"Fold_{fold+1}",
            config={
                "fold": fold+1,
                "batch_size": 8,
                "learning_rate": 1e-3,
                "num_epochs": 30,
                "optimizer": "AdamW",
                "weight_decay": 1e-4
            }
        )
        
        train_loader = DataLoader(
            full_dataset,
            batch_size=8,
            sampler=SubsetRandomSampler(train_idx),
            num_workers=4,
            pin_memory=True
        )
        val_loader = DataLoader(
            full_dataset,
            batch_size=16,
            sampler=SubsetRandomSampler(val_idx),
            num_workers=2
        )
        
        # 初始化模型
        model = MobileNetClassifier(num_classes=11).to(device)
        criterion = nn.CrossEntropyLoss()
        optimizer = optim.AdamW(model.parameters(), 
                              lr=1e-3,
                              weight_decay=1e-4)
        scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=30)
        
        train_model(model, train_loader, val_loader, criterion, 
                   optimizer, scheduler, 30, device, fold+1)

if __name__ == "__main__":
    main()