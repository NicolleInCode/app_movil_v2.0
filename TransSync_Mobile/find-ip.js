// find-ip.js - Script para encontrar la IP local automáticamente
const os = require('os');

console.log('🔍 Buscando tu IP local...\n');

const interfaces = os.networkInterfaces();
let localIP = null;

for (const interfaceName in interfaces) {
  const interfaceInfo = interfaces[interfaceName];

  for (const info of interfaceInfo) {
    // Buscar IPv4, no localhost, no interna
    if (info.family === 'IPv4' && !info.internal && info.address !== '127.0.0.1') {
      // Priorizar IPs que empiecen con 192.168 o 10.
      if (info.address.startsWith('192.168.') || info.address.startsWith('10.')) {
        localIP = info.address;
        break;
      }
      // Si no encuentra las anteriores, usar cualquier IPv4 externa
      if (!localIP) {
        localIP = info.address;
      }
    }
  }

  if (localIP) break;
}

if (localIP) {
  console.log('✅ Tu IP local es:', localIP);
  console.log('\n📝 Copia esta IP y pégala en src/utils/config.ts:');
  console.log(`const LOCAL_IP = '${localIP}'; // ← TU IP AQUÍ`);
  console.log('\n🔄 Luego reinicia la app móvil.');
} else {
  console.log('❌ No se pudo encontrar una IP local.');
  console.log('\n🔧 Soluciones alternativas:');
  console.log('1. Windows: Ejecuta `ipconfig` en CMD');
  console.log('2. macOS/Linux: Ejecuta `ifconfig` o `ip addr`');
  console.log('3. Busca "Dirección IPv4" o "inet" en los resultados');
}

console.log('\n💡 Recuerda que el backend debe estar corriendo en el puerto 5000.');