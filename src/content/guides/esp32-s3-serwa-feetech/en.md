---
title: Feetech SCS servos on an ESP32-S3 — bus, calibration and protection
summary: How to drive SCS0009 servos from an ESP32-S3 over a single pair of wires, calibrate each finger's zero, and not cook a servo on a blocked grip.
date: 2026-12-01
minutes: 8
tags: [ESP32-S3, Feetech SCS, servos, firmware]
---

Feetech **SCS** servos are not ordinary RC servos. Instead of a PWM line per actuator you get a **single half-duplex serial bus** — every servo hangs off the same pair of wires, each has its own address, and you can read position, load, voltage and temperature back out of it. That is exactly what the robotic hand needed: seven wires instead of twenty, and real feedback about the grip.

## What you need

- an ESP32-S3 (mine is a DevKitC-1 N16R8),
- Feetech SCS0009 servos (any SCS/STS will do),
- a half-duplex TTL adapter for the servo bus,
- a **5 V** supply with real current headroom — servos under load pull many times their idle draw,
- the `ftservo/FTServo` library (PlatformIO).

> The dev board's 5 V pin is enough for the first twitch and nothing more. With two servos and an actual grip the rail sags, the servos lose the bus and reset in a loop.

## The bus

One dependency in `platformio.ini`:

```ini
[env:esp32-s3-n16r8]
platform = espressif32
board = esp32-s3-devkitc-1
framework = arduino
lib_deps = ftservo/FTServo@^2.0.0
```

And in code — a UART on any pins, at **1 Mbaud**:

```cpp
const int SERVO_RX = 18;
const int SERVO_TX = 17;
const long SERVO_BAUD = 1000000;

SCSCL bus;

void setup() {
  Serial1.begin(SERVO_BAUD, SERIAL_8N1, SERVO_RX, SERVO_TX);
  bus.pSerial = &Serial1;
}
```

Every servo needs a **unique address**, assigned one at a time before they share a line. Two servos with the same ID means a silent bus and an hour of debugging.

## Calibrating zero

The SCS0009 maps **0–1023** onto roughly 300°. The theoretical centre is 512, but once a finger is assembled the mechanical zero is almost never there — the tendon is tensioned slightly differently, the gear sits one tooth over.

So each finger keeps its own `mid` and converts degrees relative to it:

```cpp
const int POS_MAX = 1023;
const float RANGE_DEG = 300.0;

int degToPos(const Finger &f, float deg) {
  return f.mid + lround(deg * POS_MAX / RANGE_DEG) * f.dir;
}
```

`mid` is stored in `Preferences` (NVS) so it survives a reboot and a reflash. Calibration is one tab in the panel: nudge the finger to its rest position and hit "save zero".

## Protection, or why the servo is still alive

The expensive lesson: a servo on a blocked grip **does not stop pulling**. It holds torque, heats up, and after a dozen seconds you can smell it. So the firmware polls every 100 ms and cuts torque when:

- temperature goes over **65 °C**,
- load stays above **90 %** for more than **2 s**,
- voltage drops below **4.5 V** (below that the SCS0009 loses the bus),
- a servo misses **three replies in a row** (a single dropped packet at 1 Mbaud is normal — don't panic on the first).

```cpp
if (f.temp > TEMP_LIMIT) fault = "temperature";
else if (fabs(f.load) > LOAD_LIMIT) {
  if (!f.overSince) f.overSince = millis();
  else if (millis() - f.overSince > OVERLOAD_MS) fault = "overload";
} else f.overSince = 0;

if (fault) bus.EnableTorque(id, 0);
```

Torque comes back on the next commanded move — except after overheating, where I wait for the servo to cool down.

## A browser panel instead of a serial monitor

The ESP32-S3 brings up its own access point and serves a page from `WebServer` on port 80. The page polls `/state` and draws position, load and temperature per finger; logs come from a ring buffer keyed by sequence number, so the page only fetches what it hasn't seen.

Far more convenient than `Serial.print` from a laptop: the hand sits on the bench, the phone is in your hand, you calibrate where you stand.

## What I'd skip next time

1. **Powering servos from the board.** A separate 5 V supply from day one.
2. **Addressing servos after assembly.** Set the ID before the servo goes into a finger.
3. **Full brightness on the built-in RGB LED.** GPIO48 on the DevKitC-1 is blinding — a dimmed colour is plenty.
