#include <Arduino.h>

// --- Pins (Check these are plugged into your ESP32) ---
#define MQ3_PIN 34    // Alcohol Sensor
#define FSR_PIN 35    // Helmet Pressure Sensor
#define BUZZER 25     // The Piezo Buzzer

void setup() {
    Serial.begin(115200);
    pinMode(BUZZER, OUTPUT);
    Serial.println("SYSTEM STARTING - OFFLINE MODE");
}

void loop() {
    // 1. Read the sensors
    int alcohol = analogRead(MQ3_PIN);
    int helmet = analogRead(FSR_PIN);

    // 2. Print values to screen so you can see them
    Serial.print("Alcohol Level: "); Serial.print(alcohol);
    Serial.print(" | Helmet Pressure: "); Serial.println(helmet);

    // 3. Simple Logic
    // If Alcohol is high OR Helmet is not pressed
    if (alcohol > 2200 || helmet < 1000) {
        digitalWrite(BUZZER, HIGH); // Alarm ON
    } else {
        digitalWrite(BUZZER, LOW);  // Alarm OFF
    }

    delay(200); // Fast updates
}