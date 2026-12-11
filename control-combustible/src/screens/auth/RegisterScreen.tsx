import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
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

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { signUp } = useAuth();
  const { colors } = useTheme();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleRegister = async () => {
    const nextErrors: Record<string, string> = {};

    if (!validators.isRequired(fullName)) {
      nextErrors.fullName = 'El nombre es obligatorio';
    }
    if (!validators.isRequired(phone) || !validators.isValidPhone(phone)) {
      nextErrors.phone = 'Ingresa un número de teléfono válido (8 a 15 dígitos)';
    }
    if (!validators.isRequired(email) || !validators.isValidEmail(email)) {
      nextErrors.email = 'Ingresa un correo electrónico válido';
    }
    if (!validators.isRequired(password) || !validators.isValidPassword(password)) {
      nextErrors.password = 'Mínimo 6 caracteres para la contraseña';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    const { error } = await signUp(email.trim(), password);
    setLoading(false);

    if (error) {
      Alert.alert('Error en el registro', error);
      return;
    }

    Alert.alert(
      'Registro exitoso',
      'Tu cuenta ha sido creada correctamente.',
      [
        {
          text: 'Continuar',
          onPress: () => {
            // Si aún no hay sesión activa (p. ej., confirmación de correo pendiente), vamos a Login
            if (navigation.getState()?.routeNames.includes('Login')) {
              navigation.navigate('Login');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.title, { color: colors.text }]}>Crear Cuenta</Text>

      <CustomInput
        label="Nombre completo"
        placeholder="Ej. Obed Casaña"
        value={fullName}
        onChangeText={setFullName}
        error={errors.fullName}
      />

      <CustomInput
        label="Teléfono"
        placeholder="Ej. 99887766"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
        error={errors.phone}
      />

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
        placeholder="Mínimo 6 caracteres"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        error={errors.password}
      />

      <CustomButton title="Registrarse" onPress={handleRegister} loading={loading} />

      <TouchableOpacity
        style={styles.linkContainer}
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={[styles.linkText, { color: colors.primary }]}>
          ¿Ya tienes cuenta? Inicia sesión
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 20,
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