// src/services/api.ts
import axios from 'axios';

const API_BASE_URL = 'http://10.0.2.2:5000/api'; // Para emulador Android

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token de autenticación
api.interceptors.request.use(
  async (config) => {
    const token = await getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado o inválido
      clearStoredAuth();
    }
    return Promise.reject(error);
  }
);

const getStoredToken = async (): Promise<string | null> => {
  try {
    const token = await AsyncStorage.getItem('token');
    return token;
  } catch (error) {
    return null;
  }
};

const clearStoredAuth = async () => {
  try {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
  } catch (error) {
    console.error('Error clearing stored auth:', error);
  }
};

// Importar AsyncStorage aquí para evitar dependencias circulares
import AsyncStorage from '@react-native-async-storage/async-storage';

export default api;