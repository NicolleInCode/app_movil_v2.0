import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useTranslation } from 'react-i18next';
import realTimeService from '../utilidades/realTimeService';

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Custom icon for drivers
const createDriverIcon = (driverName, isCurrentUser = false) => {
  const color = isCurrentUser ? '#10B981' : '#EF4444'; // green for current user, red for others

  return L.divIcon({
    html: `
      <div style="
        background-color: ${color};
        border: 2px solid white;
        border-radius: 50%;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 12px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      ">
        ${driverName.charAt(0).toUpperCase()}
      </div>
    `,
    className: 'custom-driver-marker',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12]
  });
};

// Component to handle map updates
const MapUpdater = ({ drivers, center }) => {
  const map = useMap();

  useEffect(() => {
    if (center && center.lat && center.lon) {
      map.setView([center.lat, center.lon], map.getZoom());
    }
  }, [center, map]);

  useEffect(() => {
    if (drivers && drivers.length > 0) {
      const bounds = L.latLngBounds(drivers.map(driver => [driver.lat, driver.lon]));
      map.fitBounds(bounds, { padding: [20, 20] });
    }
  }, [drivers, map]);

  return null;
};

const MapComponent = ({ height = '400px', showControls = true, className = '' }) => {
  const { t } = useTranslation();
  const [drivers, setDrivers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [mapCenter, setMapCenter] = useState({ lat: 4.6097, lon: -74.0817 }); // Bogotá, Colombia
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const mapRef = useRef(null);

  // Initialize map and WebSocket listeners
  useEffect(() => {
    const initializeMap = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Get current user info
        const token = localStorage.getItem('authToken');
        if (token) {
          // Decode token to get user info (simplified)
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            setCurrentUser(payload);
          } catch (e) {
            console.error('Error decoding token:', e);
          }
        }

        // Connect to WebSocket if not already connected
        if (!realTimeService.isConnected) {
          const userContext = currentUser ? {
            idUsuario: currentUser.id,
            idEmpresa: currentUser.empresaId,
            rol: currentUser.rol
          } : null;

          realTimeService.connect(userContext);
        }

        // Set up WebSocket listeners for driver locations
        const handleDriverLocationUpdate = (data) => {
          console.log('📍 Actualización de ubicación de conductor:', data);
          if (data.drivers) {
            setDrivers(data.drivers);
          }
        };

        const handleNewDriverLocation = (data) => {
          console.log('📍 Nueva ubicación de conductor:', data);
          setDrivers(prevDrivers => {
            const existingIndex = prevDrivers.findIndex(d => d.idConductor === data.idConductor);
            if (existingIndex >= 0) {
              // Update existing driver
              const updatedDrivers = [...prevDrivers];
              updatedDrivers[existingIndex] = { ...updatedDrivers[existingIndex], ...data };
              return updatedDrivers;
            } else {
              // Add new driver
              return [...prevDrivers, data];
            }
          });
        };

        // Register listeners
        realTimeService.on('driver:location_update', handleDriverLocationUpdate);
        realTimeService.on('driver:new_location', handleNewDriverLocation);

        // Request initial driver locations
        if (realTimeService.socket && realTimeService.isConnected) {
          realTimeService.socket.emit('drivers:get_locations', {
            empresaId: currentUser?.empresaId
          });
        }

        setIsLoading(false);

        // Cleanup function
        return () => {
          realTimeService.off('driver:location_update', handleDriverLocationUpdate);
          realTimeService.off('driver:new_location', handleNewDriverLocation);
        };

      } catch (error) {
        console.error('Error inicializando mapa:', error);
        setError('Error al cargar el mapa');
        setIsLoading(false);
      }
    };

    initializeMap();
  }, [currentUser]);

  // Handle map click for debugging
  const handleMapClick = (e) => {
    console.log('Map clicked at:', e.latlng);
  };

  if (error) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg ${className}`} style={{ height }}>
        <div className="text-center">
          <div className="text-red-500 mb-2">⚠️</div>
          <p className="text-gray-600 dark:text-gray-400">{error}</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg ${className}`} style={{ height }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
          <p className="text-gray-600 dark:text-gray-400">{t('map.loading', 'Cargando mapa...')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`} style={{ height }}>
      <MapContainer
        center={[mapCenter.lat, mapCenter.lon]}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        ref={mapRef}
        onClick={handleMapClick}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Render driver markers */}
        {drivers.map((driver) => (
          <Marker
            key={driver.idConductor}
            position={[driver.lat, driver.lon]}
            icon={createDriverIcon(
              `${driver.nomConductor} ${driver.apeConductor}`,
              currentUser && driver.idConductor === currentUser.id
            )}
          >
            <Popup>
              <div className="text-center">
                <h3 className="font-semibold text-gray-800 dark:text-gray-200">
                  {driver.nomConductor} {driver.apeConductor}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {driver.placaVehiculo ? `Vehículo: ${driver.placaVehiculo}` : 'Sin vehículo asignado'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  Última actualización: {new Date(driver.timestamp || Date.now()).toLocaleTimeString('es-CO')}
                </p>
                {driver.velocidad && (
                  <p className="text-xs text-blue-600 dark:text-blue-400">
                    Velocidad: {driver.velocidad} km/h
                  </p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        <MapUpdater drivers={drivers} center={mapCenter} />
      </MapContainer>

      {/* Map controls/info */}
      {showControls && (
        <div className="absolute top-4 right-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3 z-[1000]">
          <div className="flex items-center gap-2 text-sm">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-gray-600 dark:text-gray-400">
                {t('map.drivers', 'Conductores')} ({drivers.length})
              </span>
            </div>
          </div>
          {currentUser && (
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-500">
              {t('map.currentUser', 'Tú')}:
              <div className="flex items-center gap-1 mt-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>{currentUser.nomConductor || 'Usuario'}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Connection status indicator */}
      <div className="absolute bottom-4 left-4 z-[1000]">
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
          realTimeService.isConnected
            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
        }`}>
          <div className={`w-2 h-2 rounded-full ${
            realTimeService.isConnected ? 'bg-green-500' : 'bg-red-500'
          }`}></div>
          {realTimeService.isConnected ? t('map.connected', 'Conectado') : t('map.disconnected', 'Desconectado')}
        </div>
      </div>
    </div>
  );
};

export default MapComponent;