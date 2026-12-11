import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import * as Location from 'expo-location';
import { Barometer } from 'expo-sensors';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { CustomInput } from '../../components/CustomInput';
import { CustomButton } from '../../components/CustomButton';
import { analyzeAtmosphericPressure, BarometricDiagnosis } from '../../utils/physicsEngine';
import { validators } from '../../utils/validators';

export const RefuelFormScreen: React.FC = () => {
  const { colors } = useTheme();
  const { language, t } = useLanguage();

  const [odometer, setOdometer] = useState('');
  const [gallons, setGallons] = useState('');
  const [cost, setCost] = useState('');
  const [stationName, setStationName] = useState('');
  const [diagnosis, setDiagnosis] = useState<BarometricDiagnosis | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    let subscription: { remove: () => void } | null = null;

    Barometer.isAvailableAsync().then((available) => {
      if (available) {
        subscription = Barometer.addListener(({ pressure }) => {
          setDiagnosis(analyzeAtmosphericPressure(pressure));
        });
      } else {
        // Fallback simulado para emuladores sin hardware barométrico
        setDiagnosis(analyzeAtmosphericPressure(1013.2));
      }
    });

    return () => subscription?.remove();
  }, []);

  const handleDetectStation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso denegado', 'Se requiere ubicación para detectar la gasolinera.');
      return;
    }

    const loc = await Location.getCurrentPositionAsync({});
    const [place] = await Location.reverseGeocodeAsync({
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    });

    const detected = place
      ? `${place.name || place.street || 'Estación'} (${loc.coords.latitude.toFixed(4)}, ${loc.coords.longitude.toFixed(4)})`
      : `${loc.coords.latitude.toFixed(4)}, ${loc.coords.longitude.toFixed(4)}`;

    setStationName(detected);
  };

  const handleSaveRefuel = () => {
    const newErrors: { [key: string]: string } = {};
    if (!validators.isPositiveNumber(odometer)) newErrors.odometer = 'Ingresa un kilometraje válido';
    if (!validators.isPositiveNumber(gallons)) newErrors.gallons = 'Ingresa una cantidad válida';
    if (!validators.isPositiveNumber(cost)) newErrors.cost = 'Ingresa un monto válido';
    if (!validators.isRequired(stationName)) newErrors.station = 'Detecta o ingresa la estación';

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    Alert.alert('Registro guardado', `Carga registrada en ${stationName}.`);
    setOdometer('');
    setGallons('');
    setCost('');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.header, { color: colors.text }]}>{t.registerRefuel}</Text>

      {diagnosis && (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.primary }]}>
          <Text style={[styles.cardTitle, { color: colors.primary }]}>
            {t.atmosphericDiagnosis}: {language === 'es' ? diagnosis.titleEs : diagnosis.titleEn}
          </Text>
          <Text style={[styles.cardBody, { color: colors.textSecondary }]}>
            {language === 'es' ? diagnosis.explanationEs : diagnosis.explanationEn}
          </Text>
        </View>
      )}

      <CustomInput
        label="Kilometraje (km)"
        placeholder={t.odometerPlaceholder}
        keyboardType="numeric"
        value={odometer}
        onChangeText={setOdometer}
        error={errors.odometer}
      />

      <CustomInput
        label="Combustible (Galones)"
        placeholder={t.gallonsPlaceholder}
        keyboardType="numeric"
        value={gallons}
        onChangeText={setGallons}
        error={errors.gallons}
      />

      <CustomInput
        label="Costo Total"
        placeholder={t.pricePlaceholder}
        keyboardType="numeric"
        value={cost}
        onChangeText={setCost}
        error={errors.cost}
      />

      <CustomInput
        label="Estación de Servicio"
        placeholder="Ubicación de gasolinera"
        value={stationName}
        onChangeText={setStationName}
        error={errors.station}
      />

      <CustomButton title={t.detectStation} onPress={handleDetectStation} />
      <CustomButton title="Guardar Registro" onPress={handleSaveRefuel} />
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