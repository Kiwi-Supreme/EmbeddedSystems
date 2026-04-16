# Smart Helmet Safety Demo

This project is a lightweight website that behaves like a mobile app demo for an ESP32-based smart helmet system. It shows rider monitoring, live location, crash alerts, emergency actions, and nearest hospitals in a single static frontend.

## Features

- Mobile-style rider safety dashboard
- Real-time status cards for helmet, alcohol, and crash state
- Live map with rider movement trail
- Crash detection full-screen alert with sound and vibration
- Nearby hospital lookup with network fallback data
- Built-in simulation mode for college demos
- Optional ESP32 connection through HTTP polling or WebSocket

## Project Files

- `index.html` - UI structure
- `styles.css` - app styling and responsive mobile layout
- `script.js` - simulation, ESP32 integration logic, map behavior, and emergency flow

## How To Run

Because this is a static site, you can open `index.html` directly in a browser. For best results, run it from a small local web server so browser features like fetch and share work more reliably.

### Option 1: Open directly

1. Open `index.html` in Chrome or Edge.

### Option 2: Run a local server

If you have Python installed:

```powershell
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## Demo Modes

### Simulation Mode

This starts automatically and updates rider data every few seconds.

- `Simulate Crash` triggers the emergency overlay
- `Toggle Warning` switches helmet to not worn and alcohol to detected

### HTTP Polling Mode

If your ESP32 exposes a JSON endpoint, enter a URL like:

```text
http://192.168.4.1/data
```

Expected JSON:

```json
{
  "helmet": true,
  "alcohol": false,
  "crash": false,
  "latitude": 12.9716,
  "longitude": 77.5946
}
```

The app will poll the endpoint every 3 seconds.

### WebSocket Mode

If your ESP32 pushes updates through WebSocket, enter a URL like:

```text
ws://192.168.4.1/ws
```

Send the same JSON payload format shown above.

## ESP32 Integration Notes

You can connect the app to an ESP32 in either of these simple ways:

### 1. HTTP

- ESP32 hosts a Wi-Fi access point or joins the same Wi-Fi network as the laptop or phone
- ESP32 serves sensor JSON from a `/data` route
- The website polls that route repeatedly

### 2. WebSocket

- ESP32 opens a WebSocket server
- Whenever sensor values change, the ESP32 sends a JSON message
- The website updates immediately without polling

## Demo Logic

- `helmet = false` shows a warning
- `alcohol = true` shows a danger status
- `crash = true` opens the emergency screen, plays a tone, and vibrates if supported

## APIs Used

- OpenStreetMap tiles through Leaflet for the map
- Overpass API for nearby hospital search

If hospital lookup fails because of internet or browser restrictions, the app shows fallback demo hospitals automatically.

## Suggested College Project Demo Flow

1. Start the website in simulation mode
2. Show rider status cards changing
3. Explain the JSON payload coming from ESP32
4. Trigger `Simulate Crash`
5. Show crash popup, coordinates, hospital list, and emergency actions
6. Switch to HTTP or WebSocket mode and connect to real ESP32 data if available

## Future Improvements

- Real SMS or WhatsApp alerts through a backend
- Rider login and trip history
- Firebase or database logging
- Bluetooth Serial support through a native wrapper or Web Bluetooth
