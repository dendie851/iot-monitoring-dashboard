# IoT Monitoring Dashboard & Alert

Welcome to the IoT Monitoring Dashboard project—a comprehensive solution designed to help you monitor, visualize, and proactively manage the health of your connected devices. Whether you're working with microcontrollers, edge devices, or servers, this platform empowers you to detect issues early, minimize downtime, and ensure reliable operation across your entire infrastructure. With real-time data collection, flexible alerting, and seamless integration, you can focus on innovation while your systems stay resilient and transparent.


## Table of Contents

- [IoT Monitoring Dashboard \& Alert](#iot-monitoring-dashboard--alert)
  - [Table of Contents](#table-of-contents)
  - [1. Why Device Health Monitoring Matters](#1-why-device-health-monitoring-matters)
  - [2. The Solution: Real-Time, Scalable Monitoring](#2-the-solution-real-time-scalable-monitoring)
  - [3. Universal Scalability](#3-universal-scalability)
  - [4. System Architecture \& Scalability](#4-system-architecture--scalability)
    - [Architecture Diagram](#architecture-diagram)
    - [Data Flow Overview](#data-flow-overview)
  - [6. Deployment with Docker Compose](#6-deployment-with-docker-compose)
    - [How to Deploy](#how-to-deploy)
    - [What to Expect After Deployment](#what-to-expect-after-deployment)
    - [Initial State](#initial-state)
    - [How to Verify](#how-to-verify)
  - [7. Integration Step-by-Step](#7-integration-step-by-step)
    - [7.1 Data Sent to MQTT Broker](#71-data-sent-to-mqtt-broker)
    - [7.2 InfluxDB API Token Setup](#72-influxdb-api-token-setup)
    - [7.2 Telegraf Configuration (telegraf.conf)](#72-telegraf-configuration-telegrafconf)
    - [7.3 Grafana Data Source Configuration](#73-grafana-data-source-configuration)
    - [7.4 Query Correction (Grafana)](#74-query-correction-grafana)
      - [Example Query (RSSI)](#example-query-rssi)
      - [Example Query (Free Memory)](#example-query-free-memory)
      - [Example Query (Uptime)](#example-query-uptime)
  - [7. Grafana Dashboard](#7-grafana-dashboard)
    - [A. Trend Visualization](#a-trend-visualization)
    - [B. Alert Setting in Grafana](#b-alert-setting-in-grafana)

## 1. Why Device Health Monitoring Matters

Imagine a world where your critical IoT devices—ESP32 microcontrollers, Raspberry Pis, mini PCs, or even servers—run silently in the background, powering essential systems. But what happens when one of these devices fails? Often, there are no early warnings. Signal strength drops, memory leaks accumulate, or uptime resets unexpectedly. The result: costly downtime, frantic troubleshooting, and lost trust in your infrastructure.

This project was born from real-world pain: invisible device failures that disrupt operations. We set out to build a solution that brings device health out of the shadows, making metrics like RSSI (signal strength), uptime, and free memory visible and we can actionable, and reliable.

## 2. The Solution: Real-Time, Scalable Monitoring

We designed a robust, real-time monitoring pipeline using the Stack (MQTT Mosquitto, Telegraf, InfluxDB, Grafana). This architecture is universally scalable—whether you’re monitoring microcontrollers, edge devices, or full-scale servers. By standardizing the data flow with MQTT, you can plug in almost any device and instantly gain deep visibility into its health.

No more guessing. No more silent failures. Just clear, actionable insights—so you can focus on what matters: keeping your systems running smoothly.

## 3. Universal Scalability

This architecture works for any device (ESP32, Raspberry Pi, Mini PC, Server) by standardizing the data pathway via MQTT. Add new devices with minimal configuration and scale your monitoring as your infrastructure grows.


## 4. System Architecture & Scalability

The system uses a containerized approach (Docker) so each component runs independently.

### Architecture Diagram

![System Architecture](design/architecture.png)

### Data Flow Overview

1. **Publisher (ESP32):** Publishes a round JSON payload to MQTT Topic (e.g., `esp32/device_01/telemetry`).

   Example JSON payload:
   ```json
   {
     "device_id": "device_01",
     "rssi": -67,
     "free_memory": 24576,
     "uptime": 123456,
     "timestamp": "2025-11-25T10:15:00Z"
   }
   ```
2. **Broker MQTT (Mosquitto):** Receives and forwards the message.
3. **Collector (Telegraf):** Subscribes, transforms JSON, sends to InfluxDB.
4. **Database (InfluxDB):** Stores time-series data.
5. **Visualization & Alert (Grafana):** Queries InfluxDB for real-time graphs.


## 6. Deployment with Docker Compose

To deploy the monitoring stack, use the provided `docker-compose.yaml` file. This will start all required services (Mosquitto, Telegraf, InfluxDB, Grafana) in containers.

### How to Deploy
1. Make sure Docker is installed and running.
2. In the project directory, run:

  ```sh
  docker-compose up -d
  ```

![ss](ss/docker-1.png)


3. Wait for all containers to start. You can check status with:

![ss](ss/docker-2.png)

### What to Expect After Deployment
- All services will be running in the background as containers.
- You can access Grafana at `http://localhost:3000`

![ss](ss/grafana-login.png)
    
- InfluxDB will be available at `http://localhost:8086`.

![ss](ss/influx-login.png)

- Mosquitto MQTT broker will be running on port 1883.

- Telegraf will be collecting and forwarding data.

### Initial State
- After deployment, dashboards and data sources may need to be configured in Grafana.
- No device data will appear until your ESP32 or other publisher starts sending MQTT messages to the broker.

### How to Verify
- Open Grafana and check if the InfluxDB data source is connected.
- Use MQTT tools (e.g., MQTT Explorer) to verify Mosquitto is accepting connections.
- Check container logs for errors:
  ```sh
  docker-compose logs
  ```

## 7. Integration Step-by-Step

### 7.1 Data Sent to MQTT Broker

Before starting integration, here is an example of the data sent by the publisher (e.g., ESP32) to the MQTT broker:

**Example JSON Payload:**
```json
{
  "device_id": "device_01",
  "rssi": -67,
  "free_memory": 24576,
  "uptime": 123456,
  "timestamp": "2025-11-25T10:15:00Z"
}
```

**MQTT Explorer Screenshot:**
![MQTT Explorer Example](ss/mqtt.png)


### 7.2 InfluxDB API Token Setup

**Create API Token in InfluxDB**
   - Go to InfluxDB UI and create a token with Read/Write permissions for your bucket (e.g., `esp32_data`).
   - This token will be used by Telegraf and Grafana to write/read data.

   ![ss](ss/influx-token.png)



### 7.2 Telegraf Configuration (telegraf.conf)

**Configure Telegraf to connect to MQTT Broker and InfluxDB**
   - Edit `telegraf.conf`:
     - Set MQTT broker address:
       ```toml
       [[inputs.mqtt_consumer]]
         servers = ["tcp://mosquitto:1883"]
         topics = ["esp32/+/telemetry"]
         data_format = "json"
         tag_keys = ["device_id"]
       ```
     - Set InfluxDB output and token:
       ```toml
       [[outputs.influxdb_v2]]
         urls = ["http://influxdb:8086"]
         token = "<YOUR_INFLUXDB_TOKEN>"
         organization = "<YOUR_ORG>"
         bucket = "esp32_data"
       ```
   - Restart Telegraf after editing the config.

   **InfluxDB Data Explorer Screenshot:**

   If configuration success data will succes forward to influx from mqtt broker via telegraf (agent server)

    ![InfluxDB Data Explorer](ss/influx-bucker.png)

   ![InfluxDB Data Explorer](ss/influx-dashboard.png)



### 7.3 Grafana Data Source Configuration

**Connect Grafana to InfluxDB**
   - In Grafana, add a new data source:
     - Type: InfluxDB
     - URL: `http://influxdb:8086`
     - Organization: `<YOUR_ORG>`
     - Token: Use the same token created in step 1
     - Default bucket: `esp32_data`
   - Save and test the connection.

  ![ss](ss/grafana-dashboard.png)

  ![ss](ss/grafana-dashboard-2.png)

  ![ss](ss/grafana-connect.png)

  ![ss](ss/grafana-connect-2.png)

  ![ss](ss/grafana-connect-3.png)


### 7.4 Query Correction (Grafana)

#### Example Query (RSSI)

**RSSI Final View:**
![Grafana RSSI](ss/grafana-dashboard-rssi.png)

```flux
from(bucket: "esp32_data")
  |> range(start: v.timeRangeStart, stop: v.timeRangeStop)
  |> filter(fn: (r) => r._measurement == "mqtt_consumer")
  |> filter(fn: (r) => r._field == "rssi")
  |> aggregateWindow(every: v.windowPeriod, fn: mean, createEmpty: false)
  |> group(columns: ["device_id"])
  |> yield(name: "rssi_trend")
```

#### Example Query (Free Memory)

**Free Memory:**
![Grafana Free Memory](ss/grafana-dashboard-free-memory.png)

```flux
from(bucket: "esp32_data")
  |> range(start: v.timeRangeStart, stop: v.timeRangeStop)
  |> filter(fn: (r) => r._measurement == "mqtt_consumer")
  |> filter(fn: (r) => r._field == "free_memory")
  |> aggregateWindow(every: v.windowPeriod, fn: mean, createEmpty: false)
  |> group(columns: ["device_id"])
  |> yield(name: "free_memory_trend")
```
![ss](ss/grafana-dashboard-free-memory.png)


#### Example Query (Uptime)

**All Devices:**
![Grafana All Devices](ss/grafana-dashboard-all.png)

```flux
from(bucket: "esp32_data")
  |> range(start: v.timeRangeStart, stop: v.timeRangeStop)
  |> filter(fn: (r) => r._measurement == "mqtt_consumer")
  |> filter(fn: (r) => r._field == "uptime")
  |> last()
  |> group(columns: ["device_id"])
  |> yield(name: "uptime_last")
```

![ss](ss/grafana-dashboard-uptime.png)

## 7. Grafana Dashboard

### A. Trend Visualization

**Share Panel:**

The Share Panel in Grafana allows you to easily share specific dashboard views or panels with your team or stakeholders. By using the share feature, you can generate direct links or embed code for selected panels, making it simple to distribute real-time monitoring insights without exposing the entire dashboard. This is especially useful for highlighting key device metrics, sharing troubleshooting information, or providing targeted visibility to decision makers. The screenshots below show examples of shared panel views in action.

![Grafana Share Panel](ss/grafana-dashboard-share.png)

![Grafana Share Panel 2](ss/grafana-dashboard-share-2.png)


### B. Alert Setting in Grafana

Grafana supports automatic alerts for panels (e.g., RSSI, Free Memory, Uptime) so users get notifications when anomalies occur.

**How to Set Alerts:**
1. Open the panel you want to add an alert to (e.g., RSSI or Uptime).
2. Click the "Alert" tab then "Create Alert Rule".
3. Set alert conditions, for example:
   - If RSSI < -80 for 5 minutes
   - If Free Memory < 20kB
   - If Uptime drops drastically
4. Choose notification (Email, Telegram, etc.) as needed.
5. Save and activate the rule.

**Example Alert Rule (RSSI):**
```yaml
condition: last()
query: rssi
expression: IS BELOW -80
for: 5m
notification: Telegram
```

**Tips:**
- Use appropriate thresholds and time windows to avoid excessive alerts.
- Make sure notifications are connected to an active channel.


The screenshot above demonstrates how Grafana supports a wide range of integration contact points for alert notifications. You can connect alerts to various channels such as email, Telegram, Slack, Microsoft Teams, webhook endpoints, and more. This flexibility allows you to route critical device health alerts directly to the right teams or systems, ensuring rapid response and seamless integration with your existing workflows. Each contact point can be configured and managed within Grafana's alerting interface, making it easy to adapt notifications to your organization's needs.


![SS](ss/grafana-alert.png)

![SS](ss/grafana-alert-2.png)

![SS](ss/grafana-alert-3.png)

