import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import * as Location from 'expo-location';
import { Barometer } from 'expo-sensors';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useFuel } from '../../contexts/FuelContext';
import { CustomInput } from '../../components/CustomInput';
import { CustomButton } from '../../components/CustomButton';
import { analyzeAtmosphericPressure, BarometricDiagnosis } from '../../utils/physicsEngine';
import { validators } from '../../utils/validators';

export const RefuelFormScreen: React.FC = () => {
  const { colors } = useTheme();
  const { language, t } = useLanguage();
  const { addEntry } = useFuel();

  const [odometer, setOdometer] = useState('');
  const [gallons, setGallons] = useState('');
  const [cost, setCost] = useState('');
  const [stationName, setStationName] = useState('');
  const [diagnosis, setDiagnosis] = useState<BarometricDiagnosis | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let subscription: { remove: () => void } | null = null;

    Barometer.isAvailableAsync().then((available) => {
      if (available) {
        subscription = Barometer.addListener(({ pressure }) => {
          setDiagnosis(analyzeAtmosphericPressure(pressure));
        });
      } else {
        // Valor de referencia estándar a nivel del mar (~1013.25 hPa) si el dispositivo no tiene barómetro
        setDiagnosis(analyzeAtmosphericPressure(1013.25));
      }
    });

    return () => subscription?.remove();
  }, []);

  const handleDetectStation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        language === 'es' ? 'Permiso denegado' : 'Permission denied',
        language === 'es'
          ? 'Se requiere ubicación para detectar la gasolinera.'
          : 'Location permission is required to detect the gas station.'
      );
      return;
    }

    const loc = await Location.getCurrentPositionAsync({});
    const [place] = await Location.reverseGeocodeAsync({
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    });

    const detected = place
      ? `${place.name || place.street || (language === 'es' ? 'Estación' : 'Station')} (${loc.coords.latitude.toFixed(4)}, ${loc.coords.longitude.toFixed(4)})`
      : `${loc.coords.latitude.toFixed(4)}, ${loc.coords.longitude.toFixed(4)}`;

    setStationName(detected);
  };

  const handleSaveRefuel = async () => {
    const newErrors: Record<string, string> = {};
    if (!validators.isPositiveNumber(odometer)) {
      newErrors.odometer =
        language === 'es' ? 'Ingresa un kilometraje válido' : 'Enter a valid odometer';
    }
    if (!validators.isPositiveNumber(gallons)) {
      newErrors.gallons =
        language === 'es' ? 'Ingresa una cantidad válida' : 'Enter a valid fuel amount';
    }
    if (!validators.isPositiveNumber(cost)) {
      newErrors.cost =
        language === 'es' ? 'Ingresa un monto válido' : 'Enter a valid cost';
    }
    if (!validators.isRequired(stationName)) {
      newErrors.station =
        language === 'es'
          ? 'Detecta o ingresa la estación'
          : 'Detect or enter the gas station';
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSaving(true);
    await addEntry({
      station: stationName.trim(),
      odometer: Number(odometer),
      gallons: Number(gallons),
      cost: Number(cost),
      pressureHpa: diagnosis?.pressureHpa,
    });
    setSaving(false);

    Alert.alert(
      language === 'es' ? 'Registro guardado' : 'Refuel saved',
      language === 'es'
        ? `Carga registrada en ${stationName}.`
        : `Refuel logged at ${stationName}.`
    );

    setOdometer('');
    setGallons('');
    setCost('');
    setStationName('');
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.header, { color: colors.text }]}>{t.registerRefuel}</Text>

      {diagnosis && (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.primary },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.primary }]}>
            {t.atmosphericDiagnosis}:{' '}
            {language === 'es' ? diagnosis.titleEs : diagnosis.titleEn}
          </Text>
          <Text style={[styles.cardBody, { color: colors.textSecondary }]}>
            {language === 'es' ? diagnosis.explanationEs : diagnosis.explanationEn}
          </Text>
        </View>
      )}

      <CustomInput
        label={language === 'es' ? 'Kilometraje (km)' : 'Odometer (km)'}
        placeholder={t.odometerPlaceholder}
        keyboardType="numeric"
        value={odometer}
        onChangeText={setOdometer}
        error={errors.odometer}
      />

      <CustomInput
        label={language === 'es' ? 'Combustible (Galones)' : 'Fuel (Gallons)'}
        placeholder={t.gallonsPlaceholder}
        keyboardType="numeric"
        value={gallons}
        onChangeText={setGallons}
        error={errors.gallons}
      />

      <CustomInput
        label={language === 'es' ? 'Costo Total' : 'Total Cost'}
        placeholder={t.pricePlaceholder}
        keyboardType="numeric"
        value={cost}
        onChangeText={setCost}
        error={errors.cost}
      />

      <CustomInput
        label={language === 'es' ? 'Estación de Servicio' : 'Gas Station'}
        placeholder={
          language === 'es' ? 'Ubicación de gasolinera' : 'Gas station location'
        }
        value={stationName}
        onChangeText={setStationName}
        error={errors.station}
      />

      <CustomButton title={t.detectStation} onPress={handleDetectStation} />
      <CustomButton
        title={language === 'es' ? 'Guardar Registro' : 'Save Refuel'}
        onPress={handleSaveRefuel}
        loading={saving}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 16,
  },
  card: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardBody: {
    fontSize: 13,
    lineHeight: 18,
  },
});