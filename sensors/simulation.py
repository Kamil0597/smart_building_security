
import random
import time


class SimulationManager:
    EVENT_DURATIONS = {
        "motion": (2, 5),
        "door": (4, 9),
        "window": (6, 15),
        "smoke": (8, 15),
        "water": (10, 18),
        "temperature": (20, 30)
    }

    def __init__(self, sensors):
        self.sensors = sensors

        self.active_event = None
        self.next_event_time = time.monotonic() + random.uniform(3, 7)
        self.last_update = time.monotonic()

        self.normal_temperature = 22.0
        self.target_temperatures = {}

        for sensor in self.sensors.sensors.values():
            if sensor.sensor_type == "temperature":
                self.target_temperatures[sensor.sensor_id] = self.normal_temperature

    def update(self):
        now = time.monotonic()
        dt = now - self.last_update
        self.last_update = now

        if self.active_event is not None:
            if now >= self.active_event["end_time"]:
                self.finish_event()
                self.next_event_time = now + random.uniform(5, 12)

        elif now >= self.next_event_time:
            self.start_random_event()

        self.update_temperatures(dt)

    def start_random_event(self):
        available = [
            sensor
            for sensor in self.sensors.sensors.values()
            if sensor.enabled
            and sensor.sensor_type in self.EVENT_DURATIONS
        ]

        if not available:
            self.next_event_time = time.monotonic() + 10
            return

        sensor = random.choice(available)
        sensor_type = sensor.sensor_type

        duration = random.uniform(
            *self.EVENT_DURATIONS[sensor_type]
        )

        self.active_event = {
            "sensor_id": sensor.sensor_id,
            "type": sensor_type,
            "end_time": time.monotonic() + duration
        }

        if sensor_type == "temperature":
            self.target_temperatures[sensor.sensor_id] = random.uniform(65, 85)
        else:
            sensor.set_value(True)

        print(
            f"[SIMULATION] Event started: {sensor.sensor_id} "
            f"(duration: {duration:.1f}s)"
        )

    def finish_event(self):
        event = self.active_event
        sensor_id = event["sensor_id"]
        sensor = self.sensors.get_sensor(sensor_id)

        if event["type"] == "temperature":
            self.target_temperatures[sensor_id] = self.normal_temperature

        elif sensor is not None:
            sensor.set_value(False)

        print(f"[SIMULATION] Event finished: {sensor_id}")

        self.active_event = None

    def update_temperatures(self, dt):
        for sensor in self.sensors.sensors.values():
            if sensor.sensor_type != "temperature" or not sensor.enabled:
                continue

            sensor_id = sensor.sensor_id
            target = self.target_temperatures.setdefault(
                sensor_id, self.normal_temperature
            )

            current = sensor.value

            if target > self.normal_temperature:
                # Temperature rapidly increases during an event
                rate = 4.0
                difference = target - current
                change = min(rate * dt, difference)

            elif current > 24.0:
                # Gradual cooling after an event
                rate = 2.0
                change = -min(rate * dt, current - 22.0)

            else:
                # Small natural fluctuations
                change = random.uniform(-0.12, 0.12) * dt

                # Slowly return towards normal temperature
                change += (self.normal_temperature - current) * 0.03 * dt

                # Keep normal temperature within reasonable limits
                new_value = max(20.5, min(23.5, current + change))
                sensor.set_value(round(new_value, 2))
                continue

            sensor.set_value(round(current + change, 2))

