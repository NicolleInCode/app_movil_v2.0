// src/screens/HomeScreen.tsx - Dashboard de Conductor con Mapa
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Dimensions,
  StatusBar,
  ScrollView,
} from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import * as Location from 'expo-location';
import { useAuth } from '../contexts/AuthContext';
import { LocationData, DriverLocation } from '../types';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import io, { Socket } from 'socket.io-client';
import { API_CONFIG } from '../utils/config';

const { width, height } = Dimensions.get('window');

const HomeScreen: React.FC = () => {
  const { user, logout } = useAuth();
  const mapRef = useRef<MapView>(null);
  const socketRef = useRef<Socket | null>(null);

  const [location, setLocation] = useState<LocationData | null>(null);
  const [isSharingLocation, setIsSharingLocation] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [lastLocationUpdate, setLastLocationUpdate] = useState<string>('Nunca');
  const [locationPermission, setLocationPermission] = useState(false);
  const [otherDrivers, setOtherDrivers] = useState<DriverLocation[]>([]);
  const [mapRegion, setMapRegion] = useState({
    latitude: 4.6097, // Bogotá por defecto
    longitude: -74.0817,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  });

  useEffect(() => {
    initializeApp();
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const initializeApp = async () => {
    await initializeLocation();
    initializeSocket();
  };

  const initializeSocket = () => {
    console.log('Conectando a WebSocket:', API_CONFIG.WEBSOCKET_URL);
    socketRef.current = io(API_CONFIG.WEBSOCKET_URL, {
      transports: ['websocket'],
      upgrade: false,
    });

    socketRef.current.on('connect', () => {
      console.log('Conectado al servidor WebSocket');
      setConnectionStatus('connected');
    });

    socketRef.current.on('disconnect', () => {
      console.log('Desconectado del servidor WebSocket');
      setConnectionStatus('disconnected');
    });

    socketRef.current.on('connect_error', (error) => {
      console.error('Error de conexión WebSocket:', error);
      setConnectionStatus('disconnected');
    });

    // Escuchar ubicaciones de otros conductores
    socketRef.current.on('driverLocation', (driverData: DriverLocation) => {
      if (driverData.idUsuario !== user?.id) {
        console.log('Ubicación recibida de conductor:', driverData.nombre);
        setOtherDrivers(prev => {
          const filtered = prev.filter(d => d.idUsuario !== driverData.idUsuario);
          return [...filtered, driverData];
        });
      }
    });

    // Escuchar mensajes de audio de otros conductores
    socketRef.current.on('driverMessage', (data) => {
      if (data.senderId !== user?.id) {
        console.log('Mensaje de audio recibido de:', data.senderName);
        playReceivedAudio(data.audioData);
      }
    });
  };

  const initializeLocation = async () => {
    try {
      console.log('Solicitando permisos de ubicación...');
      const { status } = await Location.requestForegroundPermissionsAsync();
      console.log('Estado de permisos de ubicación:', status);

      if (status !== 'granted') {
        Alert.alert(
          'Permisos de ubicación requeridos',
          'Para compartir tu ubicación en tiempo real con el centro de control, necesitamos acceso a tu ubicación GPS.',
          [
            { text: 'Configuración', onPress: () => Location.requestForegroundPermissionsAsync() },
            { text: 'Más tarde', style: 'cancel' }
          ]
        );
        setLocationPermission(false);
        return;
      }

      setLocationPermission(true);
      console.log('Permisos concedidos, obteniendo ubicación inicial...');

      // Obtener ubicación inicial
      const locationResult = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const newLocation: LocationData = {
        latitude: locationResult.coords.latitude,
        longitude: locationResult.coords.longitude,
        timestamp: locationResult.timestamp,
      };

      setLocation(newLocation);
      setLastLocationUpdate(new Date().toLocaleTimeString());

      // Centrar mapa en la ubicación actual
      setMapRegion({
        latitude: newLocation.latitude,
        longitude: newLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });

      console.log('Ubicación inicial obtenida:', newLocation);

      // Iniciar compartir ubicación automáticamente
      startSharingLocation();

    } catch (error: any) {
      console.error('Error initializing location:', error);
      Alert.alert(
        'Error de ubicación',
        'No se pudo obtener tu ubicación. Verifica que los servicios de ubicación estén habilitados.',
        [
          { text: 'Reintentar', onPress: () => initializeLocation() },
          { text: 'Continuar sin GPS', style: 'cancel' }
        ]
      );
    }
  };

  const startSharingLocation = async () => {
    if (!locationPermission) {
      Alert.alert('Error', 'Permisos de ubicación no concedidos');
      return;
    }

    setIsSharingLocation(true);

    try {
      // Compartir ubicación inicial
      await shareLocation();

      // Configurar actualización automática cada 30 segundos
      const locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 30000, // 30 segundos
          distanceInterval: 100, // 100 metros
        },
        async (locationResult) => {
          const newLocation: LocationData = {
            latitude: locationResult.coords.latitude,
            longitude: locationResult.coords.longitude,
            timestamp: locationResult.timestamp,
          };

          setLocation(newLocation);
          setLastLocationUpdate(new Date().toLocaleTimeString());
          await shareLocation(newLocation);
        }
      );

      // Guardar la suscripción para poder detenerla después
      (global as any).locationSubscription = locationSubscription;
    } catch (error) {
      console.error('Error starting location sharing:', error);
      setIsSharingLocation(false);
      Alert.alert('Error', 'No se pudo iniciar el compartir ubicación');
    }
  };

  const stopSharingLocation = () => {
    setIsSharingLocation(false);

    // Detener la suscripción de ubicación
    if ((global as any).locationSubscription) {
      (global as any).locationSubscription.remove();
      (global as any).locationSubscription = null;
    }
  };

  const shareLocation = async (currentLocation?: LocationData) => {
    const locationToShare = currentLocation || location;
    if (!locationToShare || !user || !socketRef.current) return;

    try {
      const locationData = {
        idUsuario: user.id,
        nombre: user.name,
        lat: locationToShare.latitude,
        lon: locationToShare.longitude,
        timestamp: locationToShare.timestamp,
        estado: 'activo',
      };

      // Enviar ubicación via WebSocket (visible en web y otros conductores)
      socketRef.current.emit('driverLocation', locationData);

      console.log('Ubicación compartida:', locationData);
    } catch (error) {
      console.error('Error sharing location:', error);
    }
  };

  const centerOnMyLocation = () => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  };

  const startRecording = async () => {
    setIsRecording(true);
    console.log('Grabación iniciada');

    // Simular grabación por 2 segundos
    setTimeout(() => {
      stopRecording();
    }, 2000);
  };

  const stopRecording = async () => {
    setIsRecording(false);
    console.log('Grabación detenida');

    // Simular envío de mensaje de audio
    const audioData = 'audio_message_' + Date.now();
    sendAudioMessage(audioData);
  };

  const sendAudioMessage = (audioData: string) => {
    if (!socketRef.current || !user) return;

    const messageData = {
      senderId: user.id,
      senderName: user.name,
      audioData: audioData,
      timestamp: Date.now(),
    };

    socketRef.current.emit('driverMessage', messageData);
    console.log('Mensaje de audio enviado a otros conductores');

    Alert.alert('Mensaje enviado', 'Tu mensaje de voz ha sido enviado a otros conductores');
  };

  const playReceivedAudio = async (audioData: string) => {
    // Mostrar notificación de mensaje recibido
    Alert.alert(
      'Mensaje de voz recibido',
      'Has recibido un mensaje de voz de otro conductor',
      [{ text: 'OK' }]
    );
    console.log('Mensaje de audio recibido y notificado');
  };

  const handleLogout = () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Está seguro de que desea cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar sesión',
          style: 'destructive',
          onPress: () => {
            stopSharingLocation();
            logout();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>TransSync</Text>
          <Text style={styles.headerSubtitle}>Conductor: {user?.name}</Text>
        </View>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={24} color="#DC2626" />
        </TouchableOpacity>
      </View>

      {/* Map Container */}
      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_DEFAULT}
          style={styles.map}
          region={mapRegion}
          showsUserLocation={true}
          showsMyLocationButton={false}
          zoomEnabled={true}
          scrollEnabled={true}
          onRegionChangeComplete={setMapRegion}
        >
          {/* Marcador de ubicación actual */}
          {location && (
            <Marker
              coordinate={{
                latitude: location.latitude,
                longitude: location.longitude,
              }}
              title="Mi ubicación"
              description="Tu ubicación actual"
            >
              <View style={styles.myLocationMarker}>
                <Ionicons name="car" size={20} color="white" />
              </View>
            </Marker>
          )}

          {/* Marcadores de otros conductores */}
          {otherDrivers.map((driver) => (
            <Marker
              key={driver.idUsuario}
              coordinate={{
                latitude: driver.lat,
                longitude: driver.lon,
              }}
              title={driver.nombre}
              description={`Conductor - Última actualización: ${new Date(driver.timestamp).toLocaleTimeString()}`}
            >
              <View style={styles.otherDriverMarker}>
                <Ionicons name="person" size={16} color="white" />
              </View>
            </Marker>
          ))}
        </MapView>

        {/* Map Controls */}
        <View style={styles.mapControls}>
          <TouchableOpacity
            style={styles.mapControlButton}
            onPress={centerOnMyLocation}
          >
            <Ionicons name="locate" size={24} color="#2563EB" />
          </TouchableOpacity>
        </View>

        {/* Status Overlay */}
        <View style={styles.statusOverlay}>
          <View style={styles.statusRow}>
            <View style={[styles.statusIndicator, {
              backgroundColor: connectionStatus === 'connected' ? '#10B981' : '#EF4444'
            }]} />
            <Text style={styles.statusText}>
              {connectionStatus === 'connected' ? 'Conectado' :
               connectionStatus === 'connecting' ? 'Conectando...' : 'Desconectado'}
            </Text>
          </View>

          <View style={styles.statusRow}>
            <View style={[styles.statusIndicator, {
              backgroundColor: isSharingLocation ? '#10B981' : '#EF4444'
            }]} />
            <Text style={styles.statusText}>
              GPS: {isSharingLocation ? 'Compartiendo' : 'Detenido'}
            </Text>
          </View>
        </View>
      </View>

      {/* Bottom Controls */}
      <View style={styles.bottomContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.driversList}>
          <View style={styles.driverItem}>
            <View style={styles.myDriverAvatar}>
              <Ionicons name="car" size={16} color="white" />
            </View>
            <Text style={styles.driverName}>Yo</Text>
            <Text style={styles.driverStatus}>Activo</Text>
          </View>

          {otherDrivers.map((driver) => (
            <View key={driver.idUsuario} style={styles.driverItem}>
              <View style={styles.otherDriverAvatar}>
                <Ionicons name="person" size={16} color="white" />
              </View>
              <Text style={styles.driverName}>{driver.nombre.split(' ')[0]}</Text>
              <Text style={styles.driverStatus}>Activo</Text>
            </View>
          ))}
        </ScrollView>

        {/* PTT Button */}
        <TouchableOpacity
          style={[styles.pttButton, isRecording && styles.pttButtonActive]}
          onPressIn={startRecording}
          onPressOut={stopRecording}
          activeOpacity={0.8}
        >
          <View style={styles.pttIcon}>
            <FontAwesome5
              name="microphone"
              size={32}
              color={isRecording ? "#FFFFFF" : "#2563EB"}
            />
          </View>
          <Text style={[styles.pttText, isRecording && styles.pttTextActive]}>
            {isRecording ? 'HABLANDO...' : 'PRESIONA PARA HABLAR'}
          </Text>
        </TouchableOpacity>

        {isRecording && (
          <View style={styles.recordingIndicator}>
            <View style={styles.recordingDot} />
            <Text style={styles.recordingText}>Grabando...</Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  logoutButton: {
    padding: 8,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    width: width,
    height: '100%',
  },
  myLocationMarker: {
    backgroundColor: '#2563EB',
    borderRadius: 20,
    padding: 8,
    borderWidth: 3,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  otherDriverMarker: {
    backgroundColor: '#EF4444',
    borderRadius: 16,
    padding: 6,
    borderWidth: 2,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  mapControls: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  mapControlButton: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  statusOverlay: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 8,
    padding: 12,
    minWidth: 150,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  bottomContainer: {
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  driversList: {
    marginBottom: 16,
  },
  driverItem: {
    alignItems: 'center',
    marginRight: 20,
    minWidth: 60,
  },
  myDriverAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  otherDriverAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  driverName: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '600',
    textAlign: 'center',
  },
  driverStatus: {
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'center',
  },
  pttButton: {
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  pttButtonActive: {
    backgroundColor: '#EF4444',
    borderColor: '#DC2626',
  },
  pttIcon: {
    marginBottom: 8,
  },
  pttText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2563EB',
  },
  pttTextActive: {
    color: '#FFFFFF',
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  recordingDot: {
    width: 8,
    height: 8,
    backgroundColor: '#EF4444',
    borderRadius: 4,
    marginRight: 8,
  },
  recordingText: {
    color: '#EF4444',
    fontWeight: '600',
  },
});

export default HomeScreen;