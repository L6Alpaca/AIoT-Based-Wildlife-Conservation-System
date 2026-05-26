模型转换工具包
简介
本工具包提供了一系列脚本，用于将 PyTorch 模型转换为 ONNX 格式，再将 ONNX 模型转换为 TensorFlow 
SavedModel 格式，最后将 TensorFlow SavedModel 转换为 TensorFlow Lite 格式。同时，每个转换步骤
都包含了验证过程，以确保模型的准确性和兼容性。

功能概述
pth-onnx.py：将 PyTorch 的.pth模型文件转换为 ONNX 的.onnx模型文件，并进行精度验证。
onnx_to_tf.py：将 ONNX 模型转换为 TensorFlow SavedModel 格式，包含自动优化和验证。
tf_to_tflite.py：将 TensorFlow SavedModel 转换为 TensorFlow Lite 格式，并支持不同的量化模式
（float32、float16、int8）。

环境要求
Python 3.x
PyTorch
ONNX
onnx-tensorflow
TensorFlow
onnxruntime
numpy

你可以使用以下命令安装所需的库：
bash
pip install torch onnx onnx-tensorflow tensorflow onnxruntime numpy

使用方法
1. 将 PyTorch 模型转换为 ONNX 模型
编辑pth-onnx.py文件中的model_path和onnx_path变量，分别指定输入的.pth模型文件路径和输出的.onnx模型文件路径。然后运行以下命令：
bash
python pth-onnx.py

2. 将 ONNX 模型转换为 TensorFlow SavedModel
编辑onnx_to_tf.py文件中的onnx_model_path和tf_output_path变量，分别指定输入的.onnx模型文件路径和输出的 TensorFlow SavedModel 目录路径。然后运行以下命令：
bash
python onnx_to_tf.py

3. 将 TensorFlow SavedModel 转换为 TensorFlow Lite
编辑tf_to_tf.py文件中的saved_model_dir和output_dir变量，分别指定输入的 TensorFlow SavedModel 目录路径和输出的 TensorFlow Lite 模型文件目录路径。然后运行以下命令：
bash
python tf_to_tflite.py

代码结构
pth-onnx.py
MobileNetClassifier：定义了一个基于 MobileNet V3 Small 的分类模型。
validate_onnx_cpu：将 PyTorch 模型转换为 ONNX 模型，并进行精度验证。

onnx_to_tf.py
convert_onnx_to_tf：将 ONNX 模型转换为 TensorFlow SavedModel 格式，包含自动优化和验证。
handle_export_error：处理模型导出阶段的特定错误。
validate_conversion：执行跨框架精度验证。

tf_to_tflite.py
convert_tf_to_tflite：将 TensorFlow SavedModel 转换为 TensorFlow Lite 格式，并支持不同的量化模式。
validate_tflite：验证转换后的 TensorFlow Lite 模型。

注意事项
在运行pth-onnx.py时，确保num_classes参数与训练时的类别数一致。
在运行onnx_to_tf.py时，如果遇到不支持的算子，脚本会尝试对 ONNX 模型进行简化。
在运行tf_to_tflite.py时，对于int8量化模式，需要提供代表性数据集进行校准。

后续步骤建议
进行端到端性能测试，评估模型的性能。