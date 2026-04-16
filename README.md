# Smart Helmet Safety Monitoring System

## Overview

The **Smart Helmet Safety Monitoring System** is an embedded safety project built on the **ESP32** using the **Arduino framework** in PlatformIO. The system is designed to improve rider safety by continuously checking two critical conditions before and during vehicle operation:

- whether the helmet is being worn properly
- whether alcohol has been detected near the rider

If an unsafe condition is detected, the system immediately activates a **buzzer alert** to warn the user. This makes the project suitable as a prototype for preventive road-safety applications, especially in two-wheeler environments where helmet compliance and intoxication detection are important.

This repository now includes two parts:

- the **ESP32 firmware** that reads the sensors and triggers alerts
- a **web-based demo dashboard** in [embedded/README.md](/c:/Users/SHIVANI/OneDrive/Documents/PlatformIO/Projects/Smart%20helmet/embedded/README.md) that visualizes rider status, location, crash alerts, and emergency flow

## Project Objective

The main goal of this project is to create a low-cost, real-time smart safety device that can assist in reducing accident risk by monitoring rider readiness. The current implementation focuses on fast local sensing and alerting in **offline mode**, without requiring cloud connectivity or a mobile app.

## How the System Works

The firmware continuously reads values from two analog sensors connected to the ESP32:

- **MQ-3 alcohol sensor** connected to GPIO `34`
- **FSR (Force Sensitive Resistor) helmet pressure sensor** connected to GPIO `35`

The ESP32 processes these readings in a loop and applies simple decision logic:

- if the alcohol sensor value rises above the configured threshold, the system treats it as alcohol detection
- if the helmet pressure sensor value falls below the configured threshold, the system treats it as the helmet not being worn correctly
- if either of these unsafe conditions is true, the buzzer connected to GPIO `25` is turned on
- if both conditions are safe, the buzzer remains off

At the same time, the sensor values are printed to the serial monitor for live observation, testing, and threshold calibration.

## Web Dashboard Module

The project also contains a lightweight frontend demo inside [embedded/index.html](/c:/Users/SHIVANI/OneDrive/Documents/PlatformIO/Projects/Smart%20helmet/embedded/index.html). This module behaves like a mobile application interface for presenting smart helmet data in a more interactive way during demos, presentations, or project evaluations.

The dashboard includes:

- rider monitoring cards for helmet, alcohol, and ride status
- a live location map using Leaflet and OpenStreetMap
- emergency crash alerts with simulated emergency actions
- nearby hospital lookup with fallback demo data
- simulation mode for presentation use
- support for HTTP polling or WebSocket input from an ESP32 JSON endpoint

This makes the repository useful not only as an embedded prototype, but also as a complete demonstration package that combines hardware sensing with a user-friendly monitoring interface.

## Current Decision Logic

Based on the present firmware in [src/main.cpp](/c:/Users/SHIVANI/OneDrive/Documents/PlatformIO/Projects/Smart%20helmet/src/main.cpp), the alert condition is:

```cpp
if (alcohol > 2200 || helmet < 1000) {
    digitalWrite(BUZZER, HIGH);
} else {
    digitalWrite(BUZZER, LOW);
}
```

This means:

- `alcohol > 2200` triggers an unsafe alcohol warning
- `helmet < 1000` triggers a helmet-wear warning

These threshold values are prototype settings and may need to be calibrated depending on the sensor module, placement, and real-world operating conditions.

## Hardware Used

- ESP32 development board
- MQ-3 alcohol sensor
- FSR pressure sensor
- Piezo buzzer
- jumper wires and power supply

## Pin Configuration

| Component | ESP32 Pin | Purpose |
| --- | --- | --- |
| MQ-3 Alcohol Sensor | GPIO 34 | Analog alcohol level input |
| FSR Pressure Sensor | GPIO 35 | Analog helmet pressure input |
| Buzzer | GPIO 25 | Audible safety alert |

## Software Environment

- **PlatformIO**
- **Arduino framework**
- **ESP32 Dev Module**
- Serial monitor baud rate: `115200`

The project configuration is defined in [platformio.ini](/c:/Users/SHIVANI/OneDrive/Documents/PlatformIO/Projects/Smart%20helmet/platformio.ini).

The web dashboard is built with:

- HTML, CSS, and JavaScript
- Leaflet for map rendering
- OpenStreetMap tiles
- Overpass API for nearby hospital lookup

## Build and Upload

1. Open the project in PlatformIO or VS Code.
2. Connect the ESP32 board to your computer.
3. Confirm the correct upload port in `platformio.ini`.
4. Build and upload the firmware.
5. Open the serial monitor at `115200` baud to observe live sensor values.

## Run the Web Demo

1. Open the files inside the [embedded](/c:/Users/SHIVANI/OneDrive/Documents/PlatformIO/Projects/Smart%20helmet/embedded) folder.
2. Launch [embedded/index.html](/c:/Users/SHIVANI/OneDrive/Documents/PlatformIO/Projects/Smart%20helmet/embedded/index.html) in a browser.
3. Use simulation mode for presentation purposes, or provide an ESP32 HTTP or WebSocket endpoint for live data.

For best results, run the web module through a simple local server instead of opening the file directly, especially when testing fetch, geolocation, or share features.

## Project Structure

- [src/main.cpp](/c:/Users/SHIVANI/OneDrive/Documents/PlatformIO/Projects/Smart%20helmet/src/main.cpp) contains the ESP32 firmware logic
- [platformio.ini](/c:/Users/SHIVANI/OneDrive/Documents/PlatformIO/Projects/Smart%20helmet/platformio.ini) contains the PlatformIO build configuration
- [embedded/index.html](/c:/Users/SHIVANI/OneDrive/Documents/PlatformIO/Projects/Smart%20helmet/embedded/index.html) contains the web dashboard structure
- [embedded/styles.css](/c:/Users/SHIVANI/OneDrive/Documents/PlatformIO/Projects/Smart%20helmet/embedded/styles.css) contains the dashboard styling
- [embedded/script.js](/c:/Users/SHIVANI/OneDrive/Documents/PlatformIO/Projects/Smart%20helmet/embedded/script.js) contains simulation, map, and ESP32 integration logic
- [data/README.md](/c:/Users/SHIVANI/OneDrive/Documents/PlatformIO/Projects/Smart%20helmet/data/README.md) explains the prepared project datasets
- [data/mpu6050_accident_database.xlsx](/c:/Users/SHIVANI/OneDrive/Documents/PlatformIO/Projects/Smart%20helmet/data/mpu6050_accident_database.xlsx) stores MPU6050 event samples and threshold guidance
- [data/driver_customer_database.xlsx](/c:/Users/SHIVANI/OneDrive/Documents/PlatformIO/Projects/Smart%20helmet/data/driver_customer_database.xlsx) stores driver and customer records in two sheets

## Applications

This project can be used as a prototype for:

- smart helmet safety systems
- rider compliance monitoring
- intoxication warning systems
- embedded IoT safety research and academic demonstrations

## Future Enhancements

The current implementation is intentionally simple and reliable for prototype testing. It can be extended in future versions with:

- engine ignition locking
- GSM or GPS emergency alert features
- accident detection using the MPU6050
- mobile app or cloud integration
- automatic threshold calibration and data logging

## Summary

This project demonstrates a practical **ESP32-based smart helmet prototype** that combines alcohol detection and helmet-wear detection in a compact embedded system. With the addition of a browser-based monitoring dashboard, the project now presents both the hardware implementation and a professional demonstration interface. Together, these components provide a strong foundation for building more advanced transportation safety solutions.
