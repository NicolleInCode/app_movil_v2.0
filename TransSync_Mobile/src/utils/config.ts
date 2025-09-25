// src/utils/config.ts
// Configuración centralizada para URLs del API

// Obtener IP local - cambiar según tu configuración de red
const LOCAL_IP = '192.168.1.5'; // ← TU IP REAL (encontrada automáticamente)

export const API_CONFIG = {
  // URL base del API
  BASE_URL: __DEV__ 
    ? `http://${LOCAL_IP}:5000/api`
    : 'http://tu-servidor-produccion.com/api',
  
  // URL del WebSocket
  WEBSOCKET_URL: __DEV__
    ? `http://${LOCAL_IP}:5000`
    : 'http://tu-servidor-produccion.com',

  // Timeouts
  TIMEOUT: 10000,
};

// Función para obtener la IP local (útil para desarrollo)
export const getLocalIP = () => LOCAL_IP;

// Instrucciones para encontrar tu IP local:
// 1. Windows: Ejecuta `ipconfig` en CMD y busca "Dirección IPv4"
// 2. macOS/Linux: Ejecuta `ifconfig` o `ip addr` y busca la IP local
// 3. La IP típica es algo como: 192.168.1.xxx o 192.168.0.xxx
//
// También puedes ejecutar: node find-ip.js