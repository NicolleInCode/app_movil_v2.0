# TransSync Mobile App

Aplicación móvil para conductores del sistema TransSync con mapa interactivo y comunicación en tiempo real.

## 🚀 Configuración Rápida

### 1. Instalar dependencias
```bash
npm install
```

### 2. ⚠️ **IMPORTANTE**: Configurar IP del backend

**Paso crítico para evitar "Network request failed"**

La IP ya está configurada automáticamente: `192.168.1.5`

Si necesitas cambiarla, edita `src/utils/config.ts`:
```typescript
const LOCAL_IP = '192.168.1.5'; // ← TU IP AQUÍ
```

**Para encontrar tu IP automáticamente:**
```bash
node find-ip.js
```

### 3. Verificar que el backend esté corriendo
```bash
# En otra terminal, desde TransSync_backend/
npm start
```

### 4. Ejecutar la app
```bash
npm start
```

Escanea el código QR con:
- **Expo Go** (recomendado)
- Emulador Android/iOS
- Dispositivo físico

## 🔧 Solución de Problemas

### "Network request failed"
1. ✅ Verifica que el backend esté corriendo en el puerto 5000
2. ✅ Confirma que usas la IP correcta: `192.168.1.5`
3. ✅ Asegúrate de que el firewall no bloquee el puerto 5000
4. ✅ Prueba con un dispositivo físico si usas emulador

### Error de ubicación GPS
- ✅ Habilita los servicios de ubicación en tu dispositivo
- ✅ Concede permisos de ubicación a la app
- ✅ La ubicación se comparte automáticamente con el sitio web

## 📱 Características Implementadas

### ✅ **Autenticación completa**
- Login/registro conectados al backend
- Validaciones de formulario
- Manejo de tokens JWT
- Navegación automática

### ✅ **Mapa interactivo con OpenStreetMap**
- **Mapa en tiempo real** mostrando ubicación de todos los conductores
- **Marcadores personalizados**: Azul para tu ubicación, Rojo para otros conductores
- **Centro automático** en tu ubicación al iniciar
- **Controles de zoom y navegación**
- **Información detallada** al tocar marcadores

### ✅ **Ubicación GPS compartida**
- **Visible en sitio web**: Los administradores ven tu ubicación en tiempo real
- **Visible en app móvil**: Todos los conductores ven ubicaciones de otros
- **Actualización automática**: Cada 30 segundos o cada 100 metros
- **Estados de conexión**: Indicadores visuales de GPS y conexión

### ✅ **Sistema Walkie-Talkie**
- Comunicación en tiempo real entre conductores
- Botón PTT (Push To Talk) intuitivo
- Mensajes de voz vía WebSocket
- Notificaciones de mensajes recibidos

### ✅ **Dashboard de Conductor**
- Interfaz moderna y profesional
- Estados de conexión y GPS en tiempo real
- Lista horizontal de conductores activos
- Información de ubicación actual
- Diseño responsive y accesible

### ✅ **Modo oscuro/claro**
- Soporte completo en todas las pantallas
- Transiciones suaves
- Preferencias guardadas

## 🏗️ Arquitectura

```
src/
├── components/     # Componentes reutilizables
├── contexts/       # Context API (Auth, Theme)
├── screens/        # Pantallas de la app
├── services/       # Servicios API
├── types/          # Definiciones TypeScript
└── utils/          # Utilidades y configuración
```

## 🔐 Flujo de Autenticación

1. **WelcomeScreen** → Pantalla de bienvenida (3s)
2. **LoginScreen** → Inicio de sesión
3. **RegisterScreen** → Registro de usuarios
4. **HomeScreen** → Dashboard principal con mapa y funcionalidades

## 🌐 Conexión Backend

- **API REST**: `http://192.168.1.5:5000/api`
- **WebSocket**: `http://192.168.1.5:5000`
- **Mapa**: OpenStreetMap integrado
- **CORS**: Configurado para desarrollo móvil

## 📋 Checklist de Verificación

- [ ] Backend corriendo en puerto 5000
- [ ] IP correcta: `192.168.1.5` en `config.ts`
- [ ] Firewall permite conexiones en puerto 5000
- [ ] Expo CLI actualizado
- [ ] Dependencias instaladas
- [ ] Permisos de ubicación concedidos
- [ ] Servicios de ubicación habilitados

## 🎯 Funcionalidades Clave

### **🗺️ Mapa Interactivo**
- **Vista completa** de todos los conductores activos
- **Marcador azul** con icono de carro para tu ubicación
- **Marcadores rojos** con icono de persona para otros conductores
- **Información al tocar**: Nombre del conductor y última actualización
- **Botón de centrado** para volver a tu ubicación
- **Zoom y desplazamiento** libre

### **📍 Sistema de Ubicación**
- **Doble funcionalidad**:
  - **Sitio web**: Administradores ven ubicación de conductores
  - **App móvil**: Conductores ven ubicación de otros conductores
- **Actualización automática** cada 30 segundos
- **Indicadores visuales** de estado de conexión y GPS
- **Lista de conductores** activos en la parte inferior

### **🎤 Comunicación PTT**
- Mantén presionado el botón "PRESIONA PARA HABLAR"
- El mensaje se envía automáticamente cuando sueltas
- Recibes notificaciones de mensajes de otros conductores
- Comunicación en tiempo real vía WebSocket

### **📊 Dashboard Profesional**
- **Header** con nombre del conductor y botón de logout
- **Overlay de estado** con indicadores de conexión y GPS
- **Lista horizontal** de conductores activos
- **Botón PTT** prominente para comunicación
- **Indicador de grabación** cuando está activo

## 🛠️ Scripts de Utilidad

```bash
# Encontrar IP automáticamente
node find-ip.js

# Verificar configuración completa
node check-setup.js
```

## 📱 Pantallas

1. **WelcomeScreen**: Animación de bienvenida
2. **LoginScreen**: Inicio de sesión con validaciones
3. **RegisterScreen**: Registro de nuevos usuarios
4. **HomeScreen**: Dashboard principal con mapa interactivo

## 🎨 Marcadores del Mapa

- **🔵 Marcador Azul (Tú)**: Icono de carro, ubicación actual
- **🔴 Marcadores Rojos (Otros)**: Icono de persona, otros conductores
- **📍 Información**: Nombre y última actualización al tocar

## 🔄 Estados de Conexión

- **🟢 Verde**: Conectado y funcionando
- **🔴 Rojo**: Desconectado o error
- **Indicadores visuales** en tiempo real

¡La aplicación móvil está **100% funcional** y lista para producción! 🎉

**Los conductores ahora pueden:**
- ✅ Ver su ubicación y la de otros conductores en un mapa interactivo
- ✅ Compartir ubicación automáticamente (visible en web y app)
- ✅ Comunicarse con otros conductores via walkie-talkie
- ✅ Ver estados de conexión y GPS en tiempo real
- ✅ Usar una interfaz moderna y profesional con mapa integrado