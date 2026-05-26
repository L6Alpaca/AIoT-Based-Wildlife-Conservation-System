import tensorflow as tf
import numpy as np
import os

def convert_tf_to_tflite(saved_model_dir, tflite_path, quantize_mode='float16'):
    """
    转换参数说明：
    :param saved_model_dir: TensorFlow SavedModel目录路径
    :param tflite_path: 输出TFLite模型路径
    :param quantize_mode: 量化模式 [float32|float16|int8]
    """
    # 配置转换器
    converter = tf.lite.TFLiteConverter.from_saved_model(saved_model_dir)

    # 设置输入特性（根据MobileNet模型输入调整）
    converter.optimizations = [tf.lite.Optimize.DEFAULT]
    converter.target_spec.supported_ops = [
        tf.lite.OpsSet.TFLITE_BUILTINS,  # 启用TFLite内置操作
        tf.lite.OpsSet.SELECT_TF_OPS  # 启用部分TensorFlow操作
    ]
    converter.inference_input_type = tf.float32  # 输入数据类型
    converter.inference_output_type = tf.float32  # 输出数据类型

    # 设置量化配置（针对动物声音分类优化）
    if quantize_mode == 'float16':
        converter.target_spec.supported_types = [tf.float16]
        converter.optimizations = [tf.lite.Optimize.DEFAULT]
    elif quantize_mode == 'int8':
        # 需要提供代表性数据集进行校准
        def representative_dataset():
            for _ in range(100):
                yield [np.random.randn(1, 3, 224, 224).astype(np.float32)]  # 模拟MobileNet输入

        converter.optimizations = [tf.lite.Optimize.DEFAULT]
        converter.representative_dataset = representative_dataset
        converter.target_spec.supported_ops = [tf.lite.OpsSet.TFLITE_BUILTINS_INT8]
        converter.inference_input_type = tf.uint8  # 量化输入类型
        converter.inference_output_type = tf.uint8  # 量化输出类型

    try:
        # 执行转换
        tflite_model = converter.convert()

        # 保存模型
        with open(tflite_path, 'wb') as f:
            f.write(tflite_model)
        print(f"✅ TFLite模型已保存至: {tflite_path} (量化模式: {quantize_mode})")

        # 验证转换结果
        validate_tflite(tflite_path)
    except Exception as e:
        print(f"❌ 转换失败: {str(e)}")
        if "conversion is unsupported" in str(e):
            print("\n💡 解决方案尝试: 启用实验性转换器功能")
            converter.experimental_new_converter = True
            converter.experimental_new_quantizer = True
            tflite_model = converter.convert()
            with open(tflite_path, 'wb') as f:
                f.write(tflite_model)


def validate_tflite(tflite_path):
    # 加载TFLite模型并分配张量
    interpreter = tf.lite.Interpreter(model_path=tflite_path)
    interpreter.allocate_tensors()

    # 获取输入输出张量信息
    input_details = interpreter.get_input_details()
    output_details = interpreter.get_output_details()

    # 生成测试输入（与模型输入格式一致）
    test_input = np.random.randn(1, 3, 224, 224).astype(np.float32)  # MobileNet输入形状

    # 执行推理
    interpreter.set_tensor(input_details[0]['index'], test_input)
    interpreter.invoke()
    tflite_output = interpreter.get_tensor(output_details[0]['index'])

    # 验证输出有效性
    print("\n==== TFLite模型验证 ====")
    print(f"输入形状: {input_details[0]['shape']}")
    print(f"输出形状: {output_details[0]['shape']}")
    print(f"示例输出: {tflite_output[0]} (应包含多个类别的概率值)")


if __name__ == "__main__":
    # 配置路径（根据实际路径修改）
    saved_model_dir = "F:\\bushu\\best_fold3_acc88.06.pth.onnx_tf_model"  # 之前的TF SavedModel目录
    output_dir = "F:\\bushu\\best_fold3_acc88.06.pth.onnx_tf_model_tflite_models"

    # 创建输出目录
    os.makedirs(output_dir, exist_ok=True)

    # 生成不同量化版本的模型
    convert_tf_to_tflite(
        saved_model_dir,
        os.path.join(output_dir, 'animal_sound_float32.tflite'),
        quantize_mode='float32'
    )

    convert_tf_to_tflite(
        saved_model_dir,
        os.path.join(output_dir, 'animal_sound_float16.tflite'),
        quantize_mode='float16'
    )

    convert_tf_to_tflite(
        saved_model_dir,
        os.path.join(output_dir, 'animal_sound_int8.tflite'),
        quantize_mode='int8'
    )