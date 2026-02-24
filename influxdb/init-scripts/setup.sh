#!/bin/bash
# Script ini bisa digunakan untuk membuat konfigurasi tambahan jika diperlukan.
# Namun, karena kita sudah menggunakan Environment Variables di docker-compose.yml 
# (DOCKER_INFLUXDB_INIT_MODE=setup), InfluxDB sudah otomatis diinisialisasi.
# Biarkan kosong atau tambahkan konfigurasi kustom di sini jika perlu.
echo "InfluxDB initialized via environment variables."