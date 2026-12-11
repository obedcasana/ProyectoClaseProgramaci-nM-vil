import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { CustomInput } from '../../components/CustomInput';
import { CustomButton } from '../../components/CustomButton';
import { validators } from '../../utils/validators';

type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  Main: undefined;
};

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { signIn } = useAuth();
  const { colors } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const handleLogin = async () => {
  const nextErrors: { email?: string; password?: string } = {};

  if (!validators?.isRequired(email) || !validators?.isValidEmail(email)) {
    nextErrors.email = 'Ingresa un correo electrónico válido';
  }
  if (!validators?.isRequired(password) || !validators?.isValidPassword(password)) {
    nextErrors.password = 'La contraseña debe tener al menos 6 caracteres';
  }

  setErrors(nextErrors);
  if (Object.keys(nextErrors).length > 0) return;

  setLoading(true);
  try {
    const { error } = await signIn(email.trim(), password);
    if (error) {
      Alert.alert('Error de inicio de sesión', error);
    }
  } catch (err) {
    Alert.alert(
      'Error inesperado',
      err instanceof Error ? err.message : 'No se pudo conectar con el servicio de autenticación.'
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Iniciar Sesión</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Control y Rendimiento de Combustible
      </Text>

      <CustomInput
        label="Correo electrónico"
        placeholder="correo@ejemplo.com"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
      />

      <CustomInput
        label="Contraseña"
        placeholder="••••••••"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        error={errors.password}
      />

      <CustomButton title="Entrar" onPress={handleLogin} loading={loading} />

      <TouchableOpacity
        style={styles.linkContainer}
        onPress={() => navigation.navigate('Register')}
      >
        <Text style={[styles.linkText, { color: colors.primary }]}>
          ¿No tienes cuenta? Regístrate aquí
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 24,
  },
  linkContainer: {
    marginTop: 18,
    alignItems: 'center',
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
  },
});