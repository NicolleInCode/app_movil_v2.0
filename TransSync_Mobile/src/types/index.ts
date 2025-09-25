// src/types/index.ts
export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  empresa: string;
  idEmpresa: number;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface LocationData {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export interface DriverLocation {
  idUsuario: number;
  nombre: string;
  lat: number;
  lon: number;
  timestamp: number;
  estado: string;
}