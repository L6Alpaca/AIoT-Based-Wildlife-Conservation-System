"""
模型推理线程池-封装
"""

from queue import Queue
from rknn.api import RKNN
from concurrent.futures import ThreadPoolExecutor, as_completed


def initRKNN(RKNN_Model_Path, id=0):
    rknn = RKNN()
    print('--> Load RKNN model')
    ret = rknn.load_rknn(RKNN_Model_Path)
    if ret != 0:
        print("Load RKNN rknnModel failed")
        exit(ret)
    print('done')
    print('--> Init runtime environment')
    if id == 0:
        ret = rknn.init_runtime(target='rk3588',core_mask=RKNN.NPU_CORE_0)
    elif id == 1:
        ret = rknn.init_runtime(target='rk3588',core_mask=RKNN.NPU_CORE_1)
    elif id == 2:
        ret = rknn.init_runtime(target='rk3588',core_mask=RKNN.NPU_CORE_2)
    elif id == -1:
        ret = rknn.init_runtime(target='rk3588',core_mask=RKNN.NPU_CORE_0_1_2)
    else:
        ret = rknn.init_runtime()
    if ret != 0:
        print("Init runtime environment failed")
        exit(ret)
    print('done')
    return rknn


def initRKNNs(RKNN_Model_Path, TPEs=1):
    rknn_list = []
    for i in range(TPEs):
        rknn_list.append(initRKNN(RKNN_Model_Path, i % 3))
    return rknn_list


class rknnPoolExecutor():
    def __init__(self, RKNN_Model_Path, TPEs, func):
        self.TPEs = TPEs
        self.queue = Queue()
        self.rknnPool = initRKNNs(RKNN_Model_Path, TPEs)
        self.pool = ThreadPoolExecutor(max_workers=TPEs)
        self.func = func
        self.num = 0

    def put(self, frame):
        self.queue.put(self.pool.submit(
            self.func, self.rknnPool[self.num % self.TPEs], frame))
        self.num += 1

    def get(self):
        if self.queue.empty():
            return None
        fut = self.queue.get()
        return fut.result()

    def release(self):
        self.pool.shutdown()
        for rknn in self.rknnPool:
            rknn.release()