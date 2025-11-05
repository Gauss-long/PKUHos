import gpiod
import time

chip = gpiod.Chip("gpiochip0")
line = chip.get_line(17)
line.request(consumer="led", type=gpiod.LINE_REQ_DIR_OUT)

try:
    while True:
        line.set_value(1)
        time.sleep(1)
        line.set_value(0)
        time.sleep(1)
except KeyboardInterrupt:
    print("Exiting...")
finally:
    line.release()