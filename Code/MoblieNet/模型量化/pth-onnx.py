import torch
import torch.nn as nn
import numpy as np
import onnx
import onnxruntime as ort
from torchvision.models import mobilenet_v3_small

# 确保模型定义与训练时完全一致
class MobileNetClassifier(nn.Module):
    def __init__(self, num_classes):
        super().__init__()
        self.base_model = mobilenet_v3_small(pretrained=True)
        self.base_model.classifier[3] = nn.Linear(
            self.base_model.classifier[3].in_features, 
            num_classes
        )
        
    def forward(self, x):
        return self.base_model(x)

def validate_onnx_cpu(model_path, onnx_path):
    device = torch.device("cpu")
    
    # 加载模型（注意类别数要与训练一致）
    model = MobileNetClassifier(num_classes=11)
    model.load_state_dict(torch.load(model_path, map_location=device))
    model.eval()

    # 生成多形态测试数据（MobileNet输入为3通道224x224）
    test_inputs = [
        torch.randn(1, 3, 224, 224).to(device) * 0.5 + 0.5,  # 标准化模拟
        torch.rand(1, 3, 224, 224).to(device) * 2 - 1,        # 极端值测试
        torch.zeros(1, 3, 224, 224).to(device)                # 零输入测试
    ]

    # 导出ONNX（支持动态batch）
    dynamic_axes = {
        'input': {0: 'batch_size'},
        'output': {0: 'batch_size'}
    }
    torch.onnx.export(
        model,
        test_inputs[0],  # 任意样本用于追踪
        onnx_path,
        export_params=True,
        opset_version=11,
        do_constant_folding=True,
        input_names=['input'],
        output_names=['output'],
        dynamic_axes=dynamic_axes
    )

    # ONNX模型验证
    onnx_model = onnx.load(onnx_path)
    onnx.checker.check_model(onnx_model)

    # 初始化ONNX Runtime会话
    options = ort.SessionOptions()
    options.intra_op_num_threads = 4  # 根据CPU核心数调整
    ort_session = ort.InferenceSession(
        onnx_path, 
        providers=['CPUExecutionProvider'], 
        sess_options=options
    )

    # 精度验证
    max_diff = 0.0
    for idx, input_tensor in enumerate(test_inputs):
        # PyTorch推理
        with torch.no_grad():
            pytorch_output = model(input_tensor).numpy()

        # ONNX推理
        ort_inputs = {'input': input_tensor.numpy()}
        ort_output = ort_session.run(None, ort_inputs)[0]

        # 差异计算
        current_diff = np.abs(pytorch_output - ort_output).max()
        max_diff = max(max_diff, current_diff)
        print(f"样本{idx+1}最大差异: {current_diff:.6f}")

    print(f"\n验证结果: 最大精度差异为{max_diff:.6f}，符合精度要求" if max_diff < 1e-4 
          else f"警告: 检测到显著精度差异{max_diff:.6f}!")

if __name__ == "__main__":
    validate_onnx_cpu(
        model_path=r"F:\bushu\best_fold3_acc88.06.pth",
        onnx_path="F:\\bushu\\best_fold3_acc88.06.pth.onnx"
    )