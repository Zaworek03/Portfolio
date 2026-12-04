---
title: Serwa Feetech SCS na ESP32-S3 — magistrala, kalibracja i ochrona
summary: Jak podpiąć serwa SCS0009 do ESP32-S3 po jednej parze przewodów, skalibrować zero każdego palca i nie spalić napędu przy zablokowanym chwycie.
date: 2026-12-01
minutes: 8
tags: [ESP32-S3, Feetech SCS, serwa, firmware]
---

Serwa Feetech z serii **SCS** nie są zwykłymi serwami RC. Zamiast sygnału PWM na każdy napęd dostajesz **jedną magistralę szeregową half-duplex** — wszystkie serwa wiszą na tej samej parze przewodów, każde ma swój adres, a w drugą stronę odczytasz z nich pozycję, obciążenie, napięcie i temperaturę. Dokładnie tego potrzebowałem w ręce robotycznej: siedem przewodów zamiast dwudziestu i realna informacja zwrotna o chwycie.

## Co jest potrzebne

- ESP32-S3 (u mnie DevKitC-1 N16R8),
- serwa Feetech SCS0009 (albo dowolne inne SCS/STS),
- adapter TTL half-duplex do magistrali serw,
- zasilanie **5 V** o odpowiednim prądzie — serwa pod obciążeniem potrafią ściągnąć kilka razy więcej niż w spoczynku,
- biblioteka `ftservo/FTServo` (PlatformIO).

> Zasilanie z pinu 5 V płytki deweloperskiej wystarcza do pierwszego mrugnięcia i do niczego więcej. Przy dwóch serwach i realnym chwycie napięcie siada, serwa gubią komunikację i resetują się w kółko.

## Magistrala

W `platformio.ini` wystarczy jedna zależność:

```ini
[env:esp32-s3-n16r8]
platform = espressif32
board = esp32-s3-devkitc-1
framework = arduino
lib_deps = ftservo/FTServo@^2.0.0
```

A w kodzie — UART na dowolnych pinach, **1 Mbaud**:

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

Każde serwo musi mieć **unikalny adres**, nadany wcześniej pojedynczo (podłączasz jedno, ustawiasz ID, dopiero potem spinasz w magistralę). Dwa serwa o tym samym ID na jednej linii to cisza na magistrali i godzina szukania przyczyny.

## Kalibracja zera

SCS0009 ma zakres **0–1023** rozłożony na ok. 300°. Środek teoretyczny to 512, ale po złożeniu palca mechaniczne zero prawie nigdy tam nie wypada — linka jest naciągnięta trochę inaczej, przekładnia siada o ząbek.

Dlatego każdy palec trzyma własne `mid` i przelicza stopnie względem niego:

```cpp
const int POS_MAX = 1023;
const float RANGE_DEG = 300.0;

int degToPos(const Finger &f, float deg) {
  return f.mid + lround(deg * POS_MAX / RANGE_DEG) * f.dir;
}
```

Wartości `mid` zapisuję w `Preferences` (NVS), żeby przeżyły restart i reflash. Kalibracja to jedna zakładka w panelu: przestawiasz palec na oko do pozycji spoczynkowej i klikasz „zapisz zero".

## Ochrona, czyli dlaczego serwo jeszcze żyje

Najdroższa lekcja: serwo w zablokowanym chwycie **nie przestaje ciągnąć**. Trzyma moment, grzeje się i po kilkunastu sekundach pachnie. Dlatego firmware odpytuje serwa co 100 ms i wyłącza moment, gdy:

- temperatura przekroczy **65 °C**,
- obciążenie trzyma się powyżej **90 %** przez ponad **2 s**,
- napięcie spadnie poniżej **4,5 V** (poniżej tego SCS0009 gubi komunikację),
- serwo nie odpowie **trzy razy z rzędu** (pojedynczy zgubiony pakiet na 1 Mbaud to norma — nie panikuj po pierwszym).

```cpp
if (f.temp > TEMP_LIMIT) fault = "temperatura";
else if (fabs(f.load) > LOAD_LIMIT) {
  if (!f.overSince) f.overSince = millis();
  else if (millis() - f.overSince > OVERLOAD_MS) fault = "przeciazenie";
} else f.overSince = 0;

if (fault) bus.EnableTorque(id, 0);
```

Moment wraca przy następnym ruchu ze strony — poza przegrzaniem, gdzie czekam, aż serwo ostygnie.

## Panel w przeglądarce zamiast monitora szeregowego

ESP32-S3 stawia własny access point i serwuje stronę z `WebServer` na porcie 80. Strona odpytuje `/state` i rysuje pozycję, obciążenie i temperaturę każdego palca, a logi lecą z bufora kołowego po numerze sekwencji — strona pobiera tylko to, czego jeszcze nie ma.

To dużo wygodniejsze niż `Serial.print` z laptopa: ręka stoi na stole, telefon w dłoni, kalibrujesz na miejscu.

## Czego bym uniknął następnym razem

1. **Zasilania z płytki.** Osobny zasilacz 5 V od pierwszego dnia.
2. **Adresowania serw po zmontowaniu.** Nadaj ID, zanim przykręcisz serwo do palca.
3. **Pełnej jasności wbudowanej diody RGB.** GPIO48 na DevKitC-1 potrafi oślepić — przyciemniony kolor wystarczy.
