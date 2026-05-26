import onnx
from onnx_tf.backend import prepare
import os
import numpy as np
import logging

# 配置日志记录
logging.basicConfig(level=logging.INFO,
                    format='%(asctime)s - %(levelname)s - %(message)s')

def convert_onnx_to_tf(onnx_path, tf_output_dir):
    """
    将ONNX模型转换为TensorFlow SavedModel格式，包含自动优化和验证
    参数：
        onnx_path: 输入ONNX模型路径
        tf_output_dir: 输出TensorFlow模型目录
    """
    try:
        # 加载并验证ONNX模型
        logging.info("🔍 正在加载并验证ONNX模型...")
        onnx_model = onnx.load(onnx_path)
        onnx.checker.check_model(onnx_model)
        
        # 配置转换参数（针对音频模型优化）
        logging.info("🔄 开始转换模型架构...")
        tf_rep = prepare(onnx_model,
                        strict=False,       # 跳过不支持算子
                        auto_cast=True,    # 自动类型转换
                        dynamic_input_shape=True,  # 支持动态输入
                        device="CPU")      # 强制CPU模式
        
        try:
            # 导出为SavedModel格式
            logging.info("💾 正在导出TensorFlow模型...")
            tf_rep.export_graph(tf_output_dir)
            logging.info(f"✅ 转换成功！模型已保存至: {tf_output_dir}")
            
            # 执行精度验证
            validation_result = validate_conversion(onnx_path, tf_output_dir)
            if validation_result:
                logging.info("🎉 验证通过！模型精度符合要求")
            else:
                logging.warning("⚠️  验证未通过！输出存在显著差异")
            
        except Exception as export_error:
            logging.error(f"❌ 模型导出失败: {str(export_error)}")
            handle_export_error(export_error, onnx_path, tf_output_dir)
            
    except Exception as e:
        logging.error(f"❌ 转换流程异常: {str(e)}")
        raise

def handle_export_error(error, onnx_path, output_dir):
    """处理模型导出阶段的特定错误"""
    error_msg = str(error)
    
    # 处理未注册的算子
    if "Op type not registered" in error_msg:
        logging.info("🛠  检测到不支持的算子，尝试模型简化...")
        try:
            simplified_path = f"{onnx_path}_sim.onnx"
            os.system(f"python -m onnxsim {onnx_path} {simplified_path}")
            convert_onnx_to_tf(simplified_path, output_dir+"_sim")
        except Exception as sim_error:
            logging.error(f"❌ 模型简化失败: {str(sim_error)}")
    
    # 处理形状不匹配问题
    elif "dimension mismatch" in error_msg:
        logging.error("⚠️  输入输出维度不匹配，请检查模型输入配置")
        
    # 其他未知错误
    else:
        logging.error("🚨 遇到未处理的错误类型，建议：")
        logging.error("1. 检查ONNX模型是否符合标准")
        logging.error("2. 确认onnx-tensorflow版本兼容性")
        logging.error("3. 尝试使用onnxruntime验证模型")

def validate_conversion(onnx_path, tf_dir, tolerance=1e-5):
    """
    执行跨框架精度验证
    参数：
        tolerance: 允许的数值误差阈值
    返回：
        bool: 是否通过验证
    """
    try:
        import tensorflow as tf
        import onnxruntime as ort
        
        # 准备测试数据（需与模型训练预处理一致）
        logging.info("🧪 生成验证数据...")
        input_shape = (1, 3, 224, 224)  # 根据实际模型输入调整为MobileNet输入
        dummy_input = np.random.randn(*input_shape).astype(np.float32)
        
        # ONNX推理
        ort_session = ort.InferenceSession(onnx_path)
        ort_inputs = {ort_session.get_inputs()[0].name: dummy_input}
        ort_output = ort_session.run(None, ort_inputs)[0]
        
        # TensorFlow推理
        tf_model = tf.saved_model.load(tf_dir)
        infer = tf_model.signatures["serving_default"]
        tf_output = infer(tf.constant(dummy_input))[list(infer.structured_outputs.keys())[0]].numpy()
        
        # 计算差异
        diff = np.abs(ort_output - tf_output)
        max_diff = np.max(diff)
        mean_diff = np.mean(diff)
        
        # 打印验证报告
        logging.info("\n=== 精度验证报告 ===")
        logging.info(f"输入形状: {input_shape}")
        logging.info(f"ONNX输出范围: [{np.min(ort_output):.4f}, {np.max(ort_output):.4f}]")
        logging.info(f"TF输出范围:   [{np.min(tf_output):.4f}, {np.max(tf_output):.4f}]")
        logging.info(f"最大绝对误差: {max_diff:.6f}")
        logging.info(f"平均绝对误差: {mean_diff:.6f}")
        logging.info(f"允许误差阈值: {tolerance:.1e}")
        
        # 验证结果判断
        if max_diff < tolerance and mean_diff < tolerance/10:
            logging.info("✅ 精度验证通过")
            return True
        else:
            logging.warning("⚠️  精度差异超出阈值")
            return False
            
    except Exception as e:
        logging.error(f"❌ 验证过程出错: {str(e)}")
        return False

if __name__ == "__main__":
    # 配置路径（根据实际修改）
    onnx_model_path = "F:\\bushu\\best_fold3_acc88.06.pth.onnx"
    tf_output_path = "F:\\bushu\\best_fold3_acc88.06.pth.onnx_tf_model"
    
    # 执行转换流程
    convert_onnx_to_tf(onnx_model_path, tf_output_path)
    
    # 提示后续操作
    logging.info("\n后续步骤建议：")
    logging.info("1. 使用saved_model_cli检查模型结构")
    logging.info("2. 进行端到端性能测试")
    logging.info("3. 使用TensorFlow Lite转换移动端模型（如需要）")