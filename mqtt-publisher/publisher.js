const mqtt = require('mqtt');
const HOST = process.env.MQTT_BROKER_HOST || 'mosquitto'; // Gunakan nama service di Docker
const BROKER_URL = `mqtt://${HOST}:1883`;

const devices = [
    { id: "device_01", topic: "esp32/device_01/telemetry" },
    { id: "device_02", topic: "esp32/device_02/telemetry" }
];

const client = mqtt.connect(BROKER_URL);

client.on('connect', () => {
    console.log('Connected to MQTT Broker:', BROKER_URL);
    setInterval(publishMetrics, 5000); // Kirim data setiap 5 detik
});

client.on('error', (error) => {
    console.error('MQTT Connection Error:', error);
});

function publishMetrics() {
    devices.forEach(device => {
        // Simulasi data ESP32
        const rssi = Math.floor(Math.random() * (-50 - (-90)) + (-90)); // RSSI antara -90 hingga -50 dBm
        const memory = Math.floor(Math.random() * (200000 - 150000) + 150000); // Memori bebas (bytes)
        const uptime = Math.floor(Math.random() * 3600); // Waktu aktif (detik)
        
        const payload = {
            device_id: device.id,
            rssi: rssi,
            free_memory: memory,
            uptime_sec: uptime,
            timestamp: new Date().toISOString()
        };

        const jsonPayload = JSON.stringify(payload);
        
        client.publish(device.topic, jsonPayload, { qos: 0, retain: false }, (err) => {
            if (err) {
                console.error(`Failed to publish to ${device.topic}:`, err);
            } else {
                console.log(`Published to ${device.topic}: ${jsonPayload}`);
            }
        });
    });
}