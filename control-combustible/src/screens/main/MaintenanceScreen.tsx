import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { supabase } from '../../config/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { CustomInput } from '../../components/CustomInput';
import { CustomButton } from '../../components/CustomButton';
import { StatusBadge, BadgeSeverity } from '../../components/StatusBadge';
import { validators } from '../../utils/validators';
import { useFocusEffect } from '@react-navigation/native';

interface MaintenanceItem {
  id: string;
  serviceKey: string;
  nameEs: string;
  nameEn: string;
  lastServiceKm: number;
  intervalKm: number;
}

interface MaintenanceItemRow {
  id: string;
  service_key: string;
  name_es: string;
  name_en: string;
  last_service_km: number | string;
  interval_km: number | string;
}

const DEFAULT_SERVICES: Omit<MaintenanceItem, 'id'>[] = [
  { serviceKey: 'oil', nameEs: 'Cambio de Aceite y Filtro', nameEn: 'Oil & Filter Change', lastServiceKm: 40000, intervalKm: 5000 },
  { serviceKey: 'air-filter', nameEs: 'Filtro de Aire de Motor', nameEn: 'Engine Air Filter', lastServiceKm: 35000, intervalKm: 15000 },
  { serviceKey: 'brakes', nameEs: 'Revisión de Frenos', nameEn: 'Brake Inspection', lastServiceKm: 32000, intervalKm: 20000 },
  { serviceKey: 'tires', nameEs: 'Rotación y Alineación', nameEn: 'Tire Rotation & Alignment', lastServiceKm: 41000, intervalKm: 10000 },
];

const mapRowToItem = (row: MaintenanceItemRow): MaintenanceItem => ({
  id: row.id,
  serviceKey: row.service_key,
  nameEs: row.name_es,
  nameEn: row.name_en,
  lastServiceKm: Number(row.last_service_km),
  intervalKm: Number(row.interval_km),
});

export const MaintenanceScreen: React.FC = () => {
  const { user } = useAuth();
  const { colors } = useTheme();
  const { language } = useLanguage();

  const [currentOdometer, setCurrentOdometer] = useState('0');
  const [services, setServices] = useState<MaintenanceItem[]>([]);
  const [odometerError, setOdometerError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const isValidOdometer = validators.isPositiveNumber(currentOdometer);
  const parsedOdometer = isValidOdometer ? Number(currentOdometer) : 0;

  const loadMaintenanceData = useCallback(async () => {
    if (!user) {
      setServices([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [profileRes, itemsRes] = await Promise.all([
        supabase
          .from('vehicle_profiles')
          .select('current_odometer')
          .eq('user_id', user.id)
          .maybeSingle(),
        supabase
          .from('maintenance_items')
          .select('id, service_key, name_es, name_en, last_service_km, interval_km')
          .eq('user_id', user.id)
          .order('service_key', { ascending: true }),
      ]);

      if (profileRes.error) throw profileRes.error;
      if (itemsRes.error) throw itemsRes.error;

      if (profileRes.data) {
        setCurrentOdometer(String(Number(profileRes.data.current_odometer)));
      }

      if (itemsRes.data && itemsRes.data.length > 0) {
        setServices((itemsRes.data as MaintenanceItemRow[]).map(mapRowToItem));
      } else {
        // Sembramos los 4 servicios base para este usuario la primera vez
        const seedRows = DEFAULT_SERVICES.map((item) => ({
          user_id: user.id,
          service_key: item.serviceKey,
          name_es: item.nameEs,
          name_en: item.nameEn,
          last_service_km: item.lastServiceKm,
          interval_km: item.intervalKm,
        }));

        const { data: inserted, error: seedError } = await supabase
          .from('maintenance_items')
          .upsert(seedRows, { onConflict: 'user_id,service_key' })
          .select('id, service_key, name_es, name_en, last_service_km, interval_km');

        if (seedError) throw seedError;
        setServices(((inserted ?? []) as MaintenanceItemRow[]).map(mapRowToItem));
      }
    } catch (error) {
      console.error('Error cargando mantenimiento desde Supabase:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);
  
  useFocusEffect(
  useCallback(() => {
      loadMaintenanceData();
    }, [loadMaintenanceData])
  );

  const upsertOdometer = async (kmValue: number) => {
    if (!user) throw new Error('Usuario no autenticado.');

    const { error } = await supabase.from('vehicle_profiles').upsert(
      {
        user_id: user.id,
        current_odometer: kmValue,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );

    if (error) throw error;
    setCurrentOdometer(String(kmValue));
  };

  const handleUpdateOdometer = async () => {
    if (!validators.isPositiveNumber(currentOdometer)) {
      setOdometerError(
        language === 'es' ? 'Ingresa un kilometraje válido' : 'Enter a valid mileage'
      );
      return;
    }

    setOdometerError('');
    setSaving(true);
    try {
      const kmValue = Number(currentOdometer);
      await upsertOdometer(kmValue);
      Alert.alert(
        language === 'es' ? 'Lectura guardada' : 'Odometer saved',
        language === 'es'
          ? `Odómetro actualizado en Supabase a ${kmValue.toLocaleString()} km.`
          : `Odometer updated in Supabase to ${kmValue.toLocaleString()} km.`
      );
    } catch (error: any) {
      setOdometerError(
        error?.message ??
          (language === 'es'
            ? 'No se pudo guardar el odómetro en Supabase'
            : 'Could not save odometer in Supabase')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleMarkDone = async (item: MaintenanceItem) => {
    if (!validators.isPositiveNumber(currentOdometer)) {
      setOdometerError(
        language === 'es' ? 'Primero ingresa un odómetro válido' : 'Enter a valid odometer first'
      );
      return;
    }

    if (!user) return;

    setOdometerError('');
    setSaving(true);
    const kmValue = Number(currentOdometer);

    try {
      const [_, updateRes] = await Promise.all([
        upsertOdometer(kmValue),
        supabase
          .from('maintenance_items')
          .update({
            last_service_km: kmValue,
            updated_at: new Date().toISOString(),
          })
          .eq('id', item.id)
          .eq('user_id', user.id),
      ]);

      if (updateRes.error) throw updateRes.error;

      setServices((prev) =>
        prev.map((s) =>
          s.id === item.id ? { ...s, lastServiceKm: kmValue } : s
        )
      );
    } catch (error: any) {
      Alert.alert(
        language === 'es' ? 'Error al guardar' : 'Save error',
        error?.message ??
          (language === 'es'
            ? 'No se pudo actualizar el servicio en Supabase.'
            : 'Could not update maintenance item in Supabase.')
      );
    } finally {
      setSaving(false);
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
        title={
          saving
            ? language === 'es'
              ? 'Guardando...'
              : 'Saving...'
            : language === 'es'
              ? 'Actualizar Lectura'
              : 'Update Reading'
        }
        onPress={handleUpdateOdometer}
      />

      {loading ? (
        <ActivityIndicator style={styles.loader} color={colors.primary} size="large" />
      ) : (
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
                  onPress={() => handleMarkDone(item)}
                />
              </View>
            );
          })}
        </View>
      )}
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
  loader: {
    marginTop: 28,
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