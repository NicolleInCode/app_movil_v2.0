// src/screens/WelcomeScreen.tsx
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Animated,
  Dimensions,
  StatusBar,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Home: undefined;
};

type WelcomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Welcome'>;

const WelcomeScreen: React.FC = () => {
  const navigation = useNavigation<WelcomeScreenNavigationProp>();

  // Animaciones
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(height)).current;
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animación de entrada
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 10,
        friction: 3,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 20,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Animación de rotación continua del icono
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    ).start();

    // Navegar automáticamente después de 3 segundos
    const timer = setTimeout(() => {
      navigation.replace('Login');
    }, 3000);

    return () => clearTimeout(timer);
  }, [fadeAnim, slideAnim, scaleAnim, rotateAnim, navigation]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2563EB" />

      <Animated.View
        style={[
          styles.mainContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {/* Logo/Icono animado */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              transform: [{ scale: scaleAnim }, { rotate }],
            },
          ]}
        >
          <View style={styles.logoBackground}>
            <Ionicons name="bus" size={40} color="#2563EB" />
          </View>
        </Animated.View>

        {/* Título principal */}
        <Animated.Text
          style={[styles.title, { opacity: fadeAnim }]}
        >
          TransSync
        </Animated.Text>

        {/* Subtítulo */}
        <Animated.Text
          style={[styles.subtitle, { opacity: fadeAnim }]}
        >
          Sistema de gestión inteligente{'\n'}para transporte público
        </Animated.Text>

        {/* Características */}
        <Animated.View
          style={[styles.featuresContainer, { opacity: fadeAnim }]}
        >
          <View style={styles.featureItem}>
            <Ionicons name="location" size={24} color="#FFFFFF" style={styles.featureIcon} />
            <View>
              <Text style={styles.featureTitle}>Ubicación en tiempo real</Text>
              <Text style={styles.featureDescription}>Seguimiento GPS preciso</Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <Ionicons name="sync" size={24} color="#FFFFFF" style={styles.featureIcon} />
            <View>
              <Text style={styles.featureTitle}>Sincronización automática</Text>
              <Text style={styles.featureDescription}>Datos actualizados constantemente</Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <Ionicons name="shield-checkmark" size={24} color="#FFFFFF" style={styles.featureIcon} />
            <View>
              <Text style={styles.featureTitle}>Seguridad garantizada</Text>
              <Text style={styles.featureDescription}>Protección de datos avanzada</Text>
            </View>
          </View>
        </Animated.View>

        {/* Indicador de carga */}
        <Animated.View
          style={[styles.loadingContainer, { opacity: fadeAnim }]}
        >
          <View style={styles.loadingDots}>
            <View style={styles.loadingDot} />
            <View style={[styles.loadingDot, { backgroundColor: 'rgba(255,255,255,0.6)' }]} />
            <View style={[styles.loadingDot, { backgroundColor: 'rgba(255,255,255,0.3)' }]} />
          </View>
          <Text style={styles.loadingText}>Cargando...</Text>
        </Animated.View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2563EB',
  },
  mainContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logoContainer: {
    marginBottom: 32,
  },
  logoBackground: {
    width: 96,
    height: 96,
    backgroundColor: 'white',
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  title: {
    fontSize: 40,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 20,
    color: '#BFDBFE',
    textAlign: 'center',
    marginBottom: 48,
    lineHeight: 28,
  },
  featuresContainer: {
    width: '100%',
    maxWidth: 320,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  featureIcon: {
    marginRight: 16,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#BFDBFE',
  },
  loadingContainer: {
    position: 'absolute',
    bottom: 48,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  loadingDots: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  loadingDot: {
    width: 8,
    height: 8,
    backgroundColor: 'white',
    borderRadius: 4,
    marginHorizontal: 4,
  },
  loadingText: {
    color: '#BFDBFE',
    fontSize: 14,
  },
});

export default WelcomeScreen;