# 项目介绍
基于香橙派5Pro的工程：实时目标检测+串口发送目标信息

# 版本内容更新
写于 2025-03-23 

# 使用说明
conda activate AIOT-0
cd /home/orangepi/Desktop/AIOT-0/
python main.py

# 环境依赖
### 环境配置
conda create --name AIOT-0 python=3.10
conda activate AIOT-0
conda env export > AIOT-0.yaml

# 目录结构描述
E:.
|   AIOT-0.yaml     // Conda 环境
|   convert.py      // 模型转化：onnx->rknn
|   main.py         // 主程序
|   mjpeg.py        // MJPEG 推流例程
|   readme.txt      // 工程说明文件
|   rkcat.sh        // 脚本：查看NPU占用
|   rknnPool.py     // 线程池：yolo11_uart_Config.py
|   syscat.sh       // 脚本：查看 CPU、内存、网络占用
|   uartConfig.py   // 串口
|   yolo11_uart_Config.py // 子线程封装：模型推理+串口发送
|   
+---model_files     // 模型文件
|       DTL0322.onnx
|       DTL0322_fp.rknn
|       DTL0322_i8.rknn
|       
+---Quantification_Images   // 模型量化文件夹
|   |   Qimages.txt // 量化图片的路径列表
|   |   
|   \---Qimages     // 量化图片
|           1000_jpg.rf.7291a66510ca2c9c364f9c34f48117bb.jpg
|           107_jpg.rf.4ad345164370ffa7a89609995955e1ed.jpg
|           11_jpg.rf.a5c11805f76e4aaef1c8e4dbd15377c6.jpg
|           122_jpg.rf.3a17f1caec2331a764d01868d4c0f9e6.jpg
|           124_jpg.rf.e7b67c0adc68af8732072ea3d4666d8e.jpg
|           128_jpg.rf.f1dac898f8888835a621a691f486cf03.jpg
|           12_jpg.rf.2a9ff28ca82cf154a92049c8c9e6eb62.jpg
|           130_jpg.rf.3afd3e15e65ee8f691ff5c9be81a9599.jpg
|           151_jpg.rf.85b8eb53694fd94e878f44f6379bf518.jpg
|           154_jpg.rf.13ecf74a38e974212d5e98ea70f995a1.jpg
|           156_jpg.rf.a22870e5e117168ddb61378a4a9f317a.jpg
|           162_jpg.rf.eb4f43c9f595345f7def0ab47e94820e.jpg
|           164_jpg.rf.120a60a9536fd32f7396b37430099b0a.jpg
|           166_jpg.rf.dca2a0b50d491735ff3dd92db1ff7fdd.jpg
|           16_jpg.rf.88ba2bbd507a15ee89f09babef3b90f0.jpg
|           171_jpg.rf.abbefaef22a4127ea2e69da6e9e1ec61.jpg
|           173_jpg.rf.000a83f0375bd2fb6449c19691902b5a.jpg
|           192_jpg.rf.d1c0e4abb49f34cde233dfbb29b6132d.jpg
|           198_jpg.rf.21437c9e0addc1e75a85b718218be055.jpg
|           202_jpg.rf.07cf00b76cd5e933ad523a8bbb16099d.jpg
|           208_jpg.rf.fdaf2caffdc2d168c91a6ce9011ceaa6.jpg
|           222_jpg.rf.3ac2a771bd31b3d6adf6fa98c174f84c.jpg
|           225_jpg.rf.f2c5265c64d1e7286ee7291f54b62a89.jpg
|           232_jpg.rf.396585ca78f0c87e84131360b418cac8.jpg
|           252_jpg.rf.2bfd97e2efca9f2a106650226d71405e.jpg
|           263_jpg.rf.7e4fa44d150371016058e6439aa8f1c1.jpg
|           268_jpg.rf.03833d3879ae5ae24d977aac78eaa01d.jpg
|           27_jpg.rf.e2ce07bfabc1b569c6e21c502322f101.jpg
|           285_jpg.rf.a44cd425302b0315692507cb49790896.jpg
|           299_jpg.rf.99663d11818fac13e2b34eb3dee4befc.jpg
|           303_jpg.rf.a769f772232ed8bb8e1c9aa104a5a367.jpg
|           304_jpg.rf.171a71405d631f739dfaed6720037e60.jpg
|           324_jpg.rf.03895c8561e0336773565827dfbc12cb.jpg
|           332_jpg.rf.b561a6ec241470fdf8cec186a8c73471.jpg
|           356_jpg.rf.4589da9d2a7f1e0ecdf37675b8e61365.jpg
|           366_jpg.rf.1a1b0e80501c718ae4ed94b72f61d7df.jpg
|           368_jpg.rf.eb66e6b34599fc1257d71c86522167b0.jpg
|           379_jpg.rf.91e496e34e4eb1b7387362accd543fd3.jpg
|           388_jpg.rf.9a123b193e78a6fb6ae7f6a61113f08d.jpg
|           394_jpg.rf.af0a947b0596ec888ce923d9366b0571.jpg
|           408_jpg.rf.59ca2930f5793b9b6699c26e10db6c8c.jpg
|           435_jpg.rf.d788ed2bdff99d1ef466a897aa610186.jpg
|           463_jpg.rf.0f0c8f5fb0b06ed220d996caf8b6a008.jpg
|           480_jpg.rf.f9457414a301ad827222d3ab569787f4.jpg
|           513_jpg.rf.780376fddd2d1e4bfc127b0e2c27e4b6.jpg
|           518_jpg.rf.6a9dd928cccf5179071b76b3f1fa8490.jpg
|           540_jpg.rf.db4f731581d0ceccfb82e003c48432f0.jpg
|           557_jpg.rf.94fc042692ca4792b82ecac95e3eaaf8.jpg
|           55_jpg.rf.bb2fd1714c62c2c3032c0c728123d836.jpg
|           567_jpg.rf.7b27694d352a2f5278ff900ca2a9f8f1.jpg
|           582_jpg.rf.96f0cdd3ca5111eab38b125e155fd089.jpg
|           586_jpg.rf.4f6382388d9608eb54b0b1b22f985d6c.jpg
|           604_jpg.rf.6e1596362b52a2d21b37d203e07522b3.jpg
|           609_jpg.rf.5b47563f6ab4390ff364b58fe4d79939.jpg
|           628_jpg.rf.ca81b5484e11a3aee54ea14289d1e964.jpg
|           629_jpg.rf.3895e203a6634063fa40c90fa9503d9c.jpg
|           638_jpg.rf.0149eb5a36fc23334cd676ae8bfc8095.jpg
|           652_jpg.rf.1f3a522f7c51f6fffe409f2a4e2593d3.jpg
|           661_jpg.rf.9eff43007d360c56014eb11c6f28477b.jpg
|           667_jpg.rf.cdb0c80915c60f86763ad4f60f82ce10.jpg
|           669_jpg.rf.bd863555f75ac0639997fafd85c64ea1.jpg
|           685_jpg.rf.3631b37d537932b704ca7223c842cc64.jpg
|           686_jpg.rf.2ed03482115af53c64c1fc36248f0cd9.jpg
|           689_jpg.rf.b2916fdd259748d8c783dccb60e29056.jpg
|           708_jpg.rf.a6b084eb0b827c997e094845f45e2414.jpg
|           717_jpg.rf.c4961a36f5767727cdbf91b21e168a02.jpg
|           72_jpg.rf.fa9047e8aef52f74e9fb34d344b18614.jpg
|           733_jpg.rf.d1c938c8f67960daf34f338f6abb4186.jpg
|           740_jpg.rf.04a2f3dc1a1118f5d742f8ee99b93db4.jpg
|           756_jpg.rf.5ffe757fc6c3071a8694a1c04cb1922f.jpg
|           781_jpg.rf.2d0f81715b262d2c37ae9b090388b903.jpg
|           784_jpg.rf.ffb7600565bf4f52e2d90a649cba74a6.jpg
|           792_jpg.rf.e480e5241d5ae1acfc18e498ec9d80dd.jpg
|           796_jpg.rf.382971be442c00c1aa18a2dc8154f374.jpg
|           800_jpg.rf.2afbd9b664825e180339490b01246b51.jpg
|           806_jpg.rf.c58757a26048a195aef5e21921e102a9.jpg
|           820_jpg.rf.dc91b324e1cff9dd877757239944c2fb.jpg
|           826_jpg.rf.a56477b68d8c1b06ef5f067ad415e7b8.jpg
|           828_jpg.rf.9e95a58d6497fdd2c0f2e818691d3284.jpg
|           834_jpg.rf.1787384e99572b54bff5b52e2a08f4f2.jpg
|           844_jpg.rf.ea2af958eab2f8add3eedae6b7d92556.jpg
|           859_jpg.rf.d4644be9c609bf94cb8f4174a75eb5bf.jpg
|           865_jpg.rf.6a3103ced59a14b1651f57b3473f86b1.jpg
|           878_jpg.rf.366db2f23a0dd763dea22714ffb86ca8.jpg
|           894_jpg.rf.d89680e1f14fe70252ac20d213c5ee1f.jpg
|           895_jpg.rf.19f31adb2542ed3b2b4d256423741f10.jpg
|           902_jpg.rf.47227e854b4c548c82c88b55caa7e305.jpg
|           912_jpg.rf.4337740d7ac2a529ae39eff3d7c4fbee.jpg
|           926_jpg.rf.5a4a34a6b955a6400af29dda15c19f7e.jpg
|           936_jpg.rf.721d2af268078ea3ca4d7b82e42091e1.jpg
|           93_jpg.rf.c44e121b43be3bb52714a957f458a5a3.jpg
|           942_jpg.rf.750060bb84013abd921dc294fd923aef.jpg
|           954_jpg.rf.4d79e0037628a68199bd4cb50af2451d.jpg
|           965_jpg.rf.a426524a01a0c26246668d77f543c8f1.jpg
|           978_jpg.rf.9d4cd9301fc1ddebc9508df592a257bc.jpg
|           981_jpg.rf.c1c3885ff07d4962bb30f655e4729b15.jpg
|           984_jpg.rf.374677bbf0c20d1e0637132790286722.jpg
|           989_jpg.rf.a05b64c354809a691077a166d6b38dbc.jpg
|           996_jpg.rf.9f701b845fbd668b1fae610d66c7ea98.jpg
|           9_jpg.rf.eb8e232922688878a850763f2127e8fd.jpg
|
\---__pycache__     // Python 运行缓存
        func.cpython-310.pyc
        rknnPool.cpython-310.pyc
        uartConfig.cpython-310.pyc
        yolo11Config.cpython-310.pyc
        yolo11Pool.cpython-310.pyc
        yolo11_uart_Config.cpython-310.pyc
 