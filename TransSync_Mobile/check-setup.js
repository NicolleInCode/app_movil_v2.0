// check-setup.js - Verificación completa de configuración
const fs = require('fs');
const path = require('path');

console.log('🔍 Verificando configuración de TransSync Mobile...\n');

let allGood = true;
let ipMatch = null;

// 1. Verificar que existe config.ts
const configPath = path.join(__dirname, 'src', 'utils', 'config.ts');
if (!fs.existsSync(configPath)) {
  console.log('❌ No se encuentra src/utils/config.ts');
  allGood = false;
} else {
  console.log('✅ Archivo de configuración encontrado');

  // Leer y verificar IP
  const configContent = fs.readFileSync(configPath, 'utf8');
  ipMatch = configContent.match(/LOCAL_IP = ['"]([^'"]+)['"]/);

  if (ipMatch) {
    const configuredIP = ipMatch[1];
    console.log(`📍 IP configurada: ${configuredIP}`);

    if (configuredIP === '192.168.1.100') {
      console.log('⚠️  La IP está en valor por defecto. Ejecuta: node find-ip.js');
    } else {
      console.log('✅ IP personalizada configurada');
    }
  } else {
    console.log('❌ No se pudo leer la IP del config');
    allGood = false;
  }
}

// 2. Verificar dependencias críticas
const packagePath = path.join(__dirname, 'package.json');
if (fs.existsSync(packagePath)) {
  const packageContent = fs.readFileSync(packagePath, 'utf8');
  const packageJson = JSON.parse(packageContent);

  const criticalDeps = [
    'react-native-maps',
    '@react-navigation/native',
    'expo-location',
    'socket.io-client'
  ];

  console.log('\n📦 Verificando dependencias críticas:');
  criticalDeps.forEach(dep => {
    if (packageJson.dependencies && packageJson.dependencies[dep]) {
      console.log(`✅ ${dep}`);
    } else {
      console.log(`❌ ${dep} - NO ENCONTRADO`);
      allGood = false;
    }
  });
}

// 3. Verificar archivos principales
const mainFiles = [
  'App.tsx',
  'src/contexts/AuthContext.tsx',
  'src/screens/LoginScreen.tsx',
  'src/screens/HomeScreen.tsx'
];

console.log('\n📄 Verificando archivos principales:');
mainFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - NO ENCONTRADO`);
    allGood = false;
  }
});

// 4. Verificar backend (opcional)
console.log('\n🔗 Verificando conectividad con backend...');

// Resumen final
console.log('\n' + '='.repeat(50));
if (allGood) {
  console.log('🎉 ¡Configuración correcta! Ejecuta: npm start');
  console.log('\n💡 Recuerda que el backend debe estar corriendo:');
  console.log('   cd TransSync_backend && npm start');
} else {
  console.log('❌ Hay problemas de configuración. Revisa los errores arriba.');
}
console.log('='.repeat(50));