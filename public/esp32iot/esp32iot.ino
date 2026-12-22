#include <Arduino.h>
#include <ArduinoJson.h>

#define LED1 16
#define LED2 17
#define LED3 18
#define LED4 19
#define BUZZER 23

#define SW1 25
#define SW2 26
#define LDR 34

bool leds[4] = {false, false, false, false};
bool buzzer = false;

unsigned long lastSend = 0;

void updateOutputs() {
  digitalWrite(LED1, leds[0]);
  digitalWrite(LED2, leds[1]);
  digitalWrite(LED3, leds[2]);
  digitalWrite(LED4, leds[3]);
  digitalWrite(BUZZER, buzzer);
}

void sendTelemetry() {
  JsonDocument doc;

  doc["type"] = "telemetry";
  doc["deviceId"] = "ESP32_001";
  doc["ldr"] = analogRead(LDR);

  doc["switch1"] = digitalRead(SW1) == LOW;
  doc["switch2"] = digitalRead(SW2) == LOW;

  JsonArray arr = doc["leds"].to<JsonArray>();

  for (int i = 0; i < 4; i++) {
    arr.add(leds[i]);
  }

  doc["buzzer"] = buzzer;

  serializeJson(doc, Serial);
  Serial.println();
}

void receiveCommand() {
  if (!Serial.available()) return;

  String input = Serial.readStringUntil('\n');
  input.trim();

  JsonDocument doc;

  if (deserializeJson(doc, input)) return;

  if (doc["type"] != "command") return;

  const char* keys[] = {
    "led1", "led2", "led3", "led4"
  };

  for (int i = 0; i < 4; i++) {
    if (doc[keys[i]].is<bool>()) {
      leds[i] = doc[keys[i]].as<bool>();
    }
  }

  if (doc["buzzer"].is<bool>()) {
    buzzer = doc["buzzer"].as<bool>();
  }

  updateOutputs();
}

void setup() {
  Serial.begin(115200);

  Serial.setTimeout(50);

  pinMode(LED1, OUTPUT);
  pinMode(LED2, OUTPUT);
  pinMode(LED3, OUTPUT);
  pinMode(LED4, OUTPUT);

  pinMode(BUZZER, OUTPUT);

  pinMode(SW1, INPUT_PULLUP);
  pinMode(SW2, INPUT_PULLUP);

  updateOutputs();
}

void loop() {
  receiveCommand();

  if (millis() - lastSend >= 1000) {
    lastSend = millis();
    sendTelemetry();
  }
}
