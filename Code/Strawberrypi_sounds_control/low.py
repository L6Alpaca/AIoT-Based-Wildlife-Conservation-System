
import RPi.GPIO as GPIO
import time

LED_PIN = 17 # BCM编号
GPIO.setmode(GPIO.BCM)
#LED_PIN = 11
#GPIO.setmode(GPIO.BOARD)
GPIO.setup(LED_PIN, GPIO.OUT)
def GPIO_OUT():
	try:
		GPIO.output(LED_PIN, GPIO.LOW)
		print("success")
	finally:
		GPIO.cleanup()
GPIO_OUT()
