// READ-ONLY test: prints STS servo positions. It never sends a move or torque command.
#include <Arduino.h>
#include <SCServo.h>

// Assumes the Waveshare "Servo Driver with ESP32" board. Change if yours differs.
#define S_RXD 18
#define S_TXD 19

SMS_STS st;

void setup() {
  Serial.begin(115200);
  Serial1.begin(1000000, SERIAL_8N1, S_RXD, S_TXD);
  st.pSerial = &Serial1;
  delay(1000);
}

void loop() {
  for (int id = 0; id <= 5; id++) {
    int pos = st.ReadPos(id);
    if (pos == -1) {
      Serial.printf("ID%d: no reply   ", id);
    } else {
      Serial.printf("ID%d: %d   ", id, pos);
    }
  }
  Serial.println();
  delay(500);
}
