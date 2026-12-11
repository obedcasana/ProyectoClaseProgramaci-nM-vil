import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { CustomInput } from '../../components/CustomInput';
import { CustomButton } from '../../components/CustomButton';
import { validators } from '../../utils/validators';

interface MaintenanceItem {
  id: string;
  nameEs: string;
  nameEn: string;
  lastServiceKm: number;
  intervalKm: number;
}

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

  const parsedOdometer = Number(currentOdometer) || 0;

  const handleUpdateOdometer = () => {
    if (!validators.isPositiveNumber(currentOdometer)) {
      setOdometerError(
        language === 'es' ? 'Ingresa un kilometraje válido' : 'Enter a valid mileage'
      );
      return;
    }
    setOdometerError('');
  };

  const handleMarkDone = (id: string) => {
    if (!validators.isPositiveNumber(currentOdometer)) {
      setOdometerError(
        language === 'es' ? 'Primero ingresa un odómetro válido' : 'Enter a valid odometer first'
      );
      return;
    }

    setServices((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, lastServiceKm: parsedOdometer } : item
      )
    );
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        {language === 'es' ? 'Mantenimiento Preventivo' : 'Preventive Maintenance'}
      </Text>

      <CustomInput
        label={language === 'es' ? 'Odómetro Actual (km)' : 'Current Odometer (km)'}
        keyboardType="numeric"
        value={currentOdometer}
        onChangeText={setCurrentOdometer}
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

          if (remainingKm <= 0) {
            statusLabel = language === 'es' ? 'Vencido' : 'Overdue';
            statusColor = colors.error;
          } else if (remainingKm <= 1000) {
            statusLabel = language === 'es' ? 'Próximo' : 'Due soon';
            statusColor = colors.warning;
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
                <Text style={[styles.badge, { color: statusColor }]}>{statusLabel}</Text>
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
    padding: 16,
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
  badge: {
    fontSize: 13,
    fontWeight: '800',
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