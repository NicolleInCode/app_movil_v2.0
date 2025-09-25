// src/screens/RegisterScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Home: undefined;
};

type RegisterScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Register'>;

const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<RegisterScreenNavigationProp>();
  const { register, isLoading } = useAuth();
  const { isDark } = useTheme();

  const [formData, setFormData] = useState({
    nomUsuario: '',
    apeUsuario: '',
    numDocUsuario: '',
    telUsuario: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const { nomUsuario, apeUsuario, numDocUsuario, telUsuario, email, password, confirmPassword } = formData;

    if (!nomUsuario.trim()) {
      Alert.alert('Error', 'El nombre es requerido');
      return false;
    }

    if (!apeUsuario.trim()) {
      Alert.alert('Error', 'El apellido es requerido');
      return false;
    }

    if (!numDocUsuario.trim() || numDocUsuario.length < 6) {
      Alert.alert('Error', 'El número de documento debe tener al menos 6 caracteres');
      return false;
    }

    if (!telUsuario.trim() || telUsuario.length < 7) {
      Alert.alert('Error', 'El teléfono debe tener al menos 7 caracteres');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Formato de email inválido');
      return false;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    try {
      const result = await register({
        nomUsuario: formData.nomUsuario.trim(),
        apeUsuario: formData.apeUsuario.trim(),
        numDocUsuario: formData.numDocUsuario.trim(),
        telUsuario: formData.telUsuario.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      Alert.alert(
        'Registro exitoso',
        'Se ha enviado un correo de verificación. Por favor revise su bandeja de entrada.',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error al registrar usuario');
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: isDark ? '#1E3A8A' : '#2563EB' }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.mainContainer}>
          {/* Header */}
          <View style={styles.headerContainer}>
            <Text style={styles.title}>TransSync</Text>
            <Text style={styles.subtitle}>
              Crear nueva cuenta
            </Text>
          </View>

          {/* Register Form */}
          <View style={[styles.formContainer, { backgroundColor: isDark ? '#1F2937' : '#FFFFFF' }]}>
            <Text style={[styles.formTitle, { color: isDark ? '#F9FAFB' : '#1F2937' }]}>Registro</Text>

            <View style={styles.formGrid}>
              {/* Nombre */}
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { color: isDark ? '#E5E7EB' : '#374151' }]}>Nombre *</Text>
                <View style={[styles.inputWrapper, { borderColor: isDark ? '#4B5563' : '#D1D5DB', backgroundColor: isDark ? '#374151' : '#F9FAFB' }]}>
                  <Ionicons name="person" size={20} color={isDark ? '#9CA3AF' : '#6B7280'} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: isDark ? '#F9FAFB' : '#1F2937' }]}
                    placeholder="Ingrese su nombre"
                    placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                    value={formData.nomUsuario}
                    onChangeText={(value) => updateFormData('nomUsuario', value)}
                    autoCapitalize="words"
                  />
                </View>
              </View>

              {/* Apellido */}
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { color: isDark ? '#E5E7EB' : '#374151' }]}>Apellido *</Text>
                <View style={[styles.inputWrapper, { borderColor: isDark ? '#4B5563' : '#D1D5DB', backgroundColor: isDark ? '#374151' : '#F9FAFB' }]}>
                  <Ionicons name="person" size={20} color={isDark ? '#9CA3AF' : '#6B7280'} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: isDark ? '#F9FAFB' : '#1F2937' }]}
                    placeholder="Ingrese su apellido"
                    placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                    value={formData.apeUsuario}
                    onChangeText={(value) => updateFormData('apeUsuario', value)}
                    autoCapitalize="words"
                  />
                </View>
              </View>

              {/* Documento */}
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { color: isDark ? '#E5E7EB' : '#374151' }]}>Documento *</Text>
                <View style={[styles.inputWrapper, { borderColor: isDark ? '#4B5563' : '#D1D5DB', backgroundColor: isDark ? '#374151' : '#F9FAFB' }]}>
                  <Ionicons name="card" size={20} color={isDark ? '#9CA3AF' : '#6B7280'} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: isDark ? '#F9FAFB' : '#1F2937' }]}
                    placeholder="Número de documento"
                    placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                    value={formData.numDocUsuario}
                    onChangeText={(value) => updateFormData('numDocUsuario', value)}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              {/* Teléfono */}
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { color: isDark ? '#E5E7EB' : '#374151' }]}>Teléfono *</Text>
                <View style={[styles.inputWrapper, { borderColor: isDark ? '#4B5563' : '#D1D5DB', backgroundColor: isDark ? '#374151' : '#F9FAFB' }]}>
                  <Ionicons name="call" size={20} color={isDark ? '#9CA3AF' : '#6B7280'} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: isDark ? '#F9FAFB' : '#1F2937' }]}
                    placeholder="Número de teléfono"
                    placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                    value={formData.telUsuario}
                    onChangeText={(value) => updateFormData('telUsuario', value)}
                    keyboardType="phone-pad"
                  />
                </View>
              </View>

              {/* Email - Full Width */}
              <View style={[styles.inputContainer, styles.fullWidth]}>
                <Text style={[styles.inputLabel, { color: isDark ? '#E5E7EB' : '#374151' }]}>Correo electrónico *</Text>
                <View style={[styles.inputWrapper, { borderColor: isDark ? '#4B5563' : '#D1D5DB', backgroundColor: isDark ? '#374151' : '#F9FAFB' }]}>
                  <Ionicons name="mail" size={20} color={isDark ? '#9CA3AF' : '#6B7280'} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: isDark ? '#F9FAFB' : '#1F2937' }]}
                    placeholder="Ingrese su email"
                    placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                    value={formData.email}
                    onChangeText={(value) => updateFormData('email', value)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

              {/* Password - Full Width */}
              <View style={[styles.inputContainer, styles.fullWidth]}>
                <Text style={[styles.inputLabel, { color: isDark ? '#E5E7EB' : '#374151' }]}>Contraseña *</Text>
                <View style={[styles.inputWrapper, { borderColor: isDark ? '#4B5563' : '#D1D5DB', backgroundColor: isDark ? '#374151' : '#F9FAFB' }]}>
                  <Ionicons name="lock-closed" size={20} color={isDark ? '#9CA3AF' : '#6B7280'} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: isDark ? '#F9FAFB' : '#1F2937' }]}
                    placeholder="Cree una contraseña segura"
                    placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                    value={formData.password}
                    onChangeText={(value) => updateFormData('password', value)}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <Ionicons
                      name={showPassword ? "eye-off" : "eye"}
                      size={20}
                      color={isDark ? '#9CA3AF' : '#6B7280'}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Confirm Password - Full Width */}
              <View style={[styles.inputContainer, styles.fullWidth]}>
                <Text style={[styles.inputLabel, { color: isDark ? '#E5E7EB' : '#374151' }]}>Confirmar contraseña *</Text>
                <View style={[styles.inputWrapper, { borderColor: isDark ? '#4B5563' : '#D1D5DB', backgroundColor: isDark ? '#374151' : '#F9FAFB' }]}>
                  <Ionicons name="lock-closed" size={20} color={isDark ? '#9CA3AF' : '#6B7280'} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: isDark ? '#F9FAFB' : '#1F2937' }]}
                    placeholder="Confirme su contraseña"
                    placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                    value={formData.confirmPassword}
                    onChangeText={(value) => updateFormData('confirmPassword', value)}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                    <Ionicons
                      name={showConfirmPassword ? "eye-off" : "eye"}
                      size={20}
                      color={isDark ? '#9CA3AF' : '#6B7280'}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Register Button */}
            <TouchableOpacity
              style={styles.registerButton}
              onPress={handleRegister}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.registerButtonText}>Crear Cuenta</Text>
              )}
            </TouchableOpacity>

            {/* Login Link */}
            <TouchableOpacity
              style={styles.loginLink}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={[styles.loginLinkText, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>¿Ya tiene cuenta? </Text>
              <Text style={styles.loginLinkTextBold}>Iniciar sesión</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  mainContainer: {
    flex: 1,
    padding: 24,
  },
  headerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 18,
    color: '#BFDBFE',
    textAlign: 'center',
  },
  formContainer: {
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 24,
  },
  formGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  inputContainer: {
    width: '48%',
    marginBottom: 16,
  },
  fullWidth: {
    width: '100%',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
  registerButton: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 24,
    marginBottom: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginLinkText: {
    fontSize: 16,
  },
  loginLinkTextBold: {
    fontSize: 16,
    color: '#2563EB',
    fontWeight: '600',
  },
});

export default RegisterScreen;