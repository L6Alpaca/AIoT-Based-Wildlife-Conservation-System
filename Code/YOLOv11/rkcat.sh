#! /bin/bash
# 用于：查看NPU占用
# 指令：./rkcat.sh

while true  
do
  sudo cat /sys/kernel/debug/rknpu/load  
  echo "---"
  sleep 1 
done
