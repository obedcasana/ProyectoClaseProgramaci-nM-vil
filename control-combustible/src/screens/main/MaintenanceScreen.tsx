import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { CustomInput } from '../../components/CustomInput';
import { CustomButton } from '../../components/CustomButton';
import { StatusBadge, BadgeSeverity } from '../../components/StatusBadge';
import { validators } from '../../utils/validators';

interface MaintenanceItem {
  id: string;
  nameEs: string;
  nameEn: string;
  lastServiceKm: number;
  intervalKm: number;
}

const ODOMETER_STORAGE_KEY = '@fuel_app:current_odometer';
const SERVICES_STORAGE_KEY = '@fuel_app:maintenance_services';

const INITIAL_SERVICES: MaintenanceItem[] = [
  { id: 'oil', nameEs: 'Cambio de Aceite y Filtro', nameEn: 'Oil & Filter Change', lastServiceKm: 40000, intervalKm: 5000 },
  { id: 'air-filter', nameEs: 'Filtro de Aire de Motor', nameEn: 'Engine Air Filter', lastServiceKm: 35000, intervalKm: 15000 },
  { id: 'brakes', nameEs: 'Revisión de Frenos', nameEn: 'Brake Inspection', lastServiceKm: 32000, intervalKm: 20000 },
  { id: 'tires', nameEs: 'Rotación y Alineación', nameEn: 'Tire Rotation & Alignment', lastServiceKm: 41000, intervalKm: 10000 },
];

export const MaintenanceScreen: React.FC = () => {
  const { colors } = useTheme();
  const { language } = useLanguage();

  const [currentOdometer, setCurrentOdometer] = useState('44200');
  const [services, setServices] = useState<MaintenanceItem[]>(INITIAL_SERVICES);
  const [odometerError, setOdometerError] = useState('');

  const isValidOdometer = validators.isPositiveNumber(currentOdometer);
  const parsedOdometer = isValidOdometer ? Number(currentOdometer) : 0;

  useEffect(() => {
    let isMounted = true;

    const loadSavedMaintenanceData = async () => {
      try {
        const [savedOdometer, savedServicesJson] = await Promise.all([
          AsyncStorage.getItem(ODOMETER_STORAGE_KEY),
          AsyncStorage.getItem(SERVICES_STORAGE_KEY),
        ]);

        if (!isMounted) return;

        if (savedOdometer && validators.isPositiveNumber(savedOdometer)) {
          setCurrentOdometer(savedOdometer);
        }

        if (savedServicesJson) {
          const parsedServices = JSON.parse(savedServicesJson);
          if (Array.isArray(parsedServices) && parsedServices.length > 0) {
            setServices(parsedServices);
          }
        }
      } catch {
        // Si falla la lectura inicial, conservamos los valores por defecto
      }
    };

    loadSavedMaintenanceData();

    return () => {
      isMounted = false;
    };
  }, []);

  const persistOdometer = async (value: string) => {
    const normalized = String(Number(value));
    await AsyncStorage.setItem(ODOMETER_STORAGE_KEY, normalized);
    setCurrentOdometer(normalized);
  };

  const persistServices = async (nextServices: MaintenanceItem[]) => {
    await AsyncStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(nextServices));
    setServices(nextServices);
  };

  const handleUpdateOdometer = async () => {
    if (!validators.isPositiveNumber(currentOdometer)) {
      setOdometerError(
        language === 'es' ? 'Ingresa un kilometraje válido' : 'Enter a valid mileage'
      );
      return;
    }

    setOdometerError('');
    try {
      await persistOdometer(currentOdometer);
      Alert.alert(
        language === 'es' ? 'Lectura guardada' : 'Odometer saved',
        language === 'es'
          ? `Odómetro actualizado a ${Number(currentOdometer).toLocaleString()} km.`
          : `Odometer updated to ${Number(currentOdometer).toLocaleString()} km.`
      );
    } catch {
      setOdometerError(
        language === 'es'
          ? 'No se pudo guardar el odómetro en el dispositivo'
          : 'Could not save odometer on device'
      );
    }
  };

  const handleMarkDone = async (id: string) => {
    if (!validators.isPositiveNumber(currentOdometer)) {
      setOdometerError(
        language === 'es' ? 'Primero ingresa un odómetro válido' : 'Enter a valid odometer first'
      );
      return;
    }

    setOdometerError('');
    const kmValue = Number(currentOdometer);
    const updatedServices = services.map((item) =>
      item.id === id ? { ...item, lastServiceKm: kmValue } : item
    );

    try {
      await Promise.all([
        persistOdometer(currentOdometer),
        persistServices(updatedServices),
      ]);
    } catch {
      Alert.alert(
        language === 'es' ? 'Error al guardar' : 'Save error',
        language === 'es'
          ? 'No se pudo guardar el cambio de mantenimiento.'
          : 'Could not save maintenance update.'
      );
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.title, { color: colors.text }]}>
        {language === 'es' ? 'Mantenimiento Preventivo' : 'Preventive Maintenance'}
      </Text>

      <CustomInput
        label={language === 'es' ? 'Odómetro Actual (km)' : 'Current Odometer (km)'}
        keyboardType="numeric"
        value={currentOdometer}
        onChangeText={(text) => {
          setCurrentOdometer(text);
          if (odometerError) setOdometerError('');
        }}
        error={odometerError}
      />

      <CustomButton
        title={language === 'es' ? 'Actualizar Lectura' : 'Update Reading'}
        onPress={handleUpdateOdometer}
      />

      <View style={styles.list}>
        {services.map((item) => {
          const nextDueKm = item.lastServiceKm + item.intervalKm;
          const remainingKm = nextDueKm - parsedOdometer;

          let statusLabel = language === 'es' ? 'Al día' : 'Up to date';
          let statusColor = colors.success;
          let severity: BadgeSeverity = 'ok';

          if (remainingKm <= 0) {
            statusLabel = language === 'es' ? 'Vencido' : 'Overdue';
            statusColor = colors.error;
            severity = 'overdue';
          } else if (remainingKm <= 1000) {
            statusLabel = language === 'es' ? 'Próximo' : 'Due soon';
            statusColor = colors.warning;
            severity = 'soon';
          }

          return (
            <View
              key={item.id}
              style={[
                styles.card,
                { backgroundColor: colors.card, borderColor: statusColor },
              ]}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.serviceName, { color: colors.text }]}>
                  {language === 'es' ? item.nameEs : item.nameEn}
                </Text>
                <StatusBadge label={statusLabel} severity={severity} />
              </View>

              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                {language === 'es'
                  ? `Próximo servicio: ${nextDueKm.toLocaleString()} km`
                  : `Next service: ${nextDueKm.toLocaleString()} km`}
              </Text>

              <Text style={[styles.remainingText, { color: statusColor }]}>
                {remainingKm >= 0
                  ? language === 'es'
                    ? `Restan ${remainingKm.toLocaleString()} km`
                    : `${remainingKm.toLocaleString()} km remaining`
                  : language === 'es'
                    ? `Excedido por ${Math.abs(remainingKm).toLocaleString()} km`
                    : `Overdue by ${Math.abs(remainingKm).toLocaleString()} km`}
              </Text>

              <CustomButton
                title={language === 'es' ? 'Marcar Realizado Hoy' : 'Mark Done Today'}
                onPress={() => handleMarkDone(item.id)}
              />
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 28,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 14,
  },
  list: {
    marginTop: 14,
  },
  card: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  metaText: {
    fontSize: 13,
    marginBottom: 4,
  },
  remainingText: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
});