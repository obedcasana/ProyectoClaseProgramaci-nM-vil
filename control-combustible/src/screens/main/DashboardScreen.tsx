import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useFuel } from '../../contexts/FuelContext';

export const DashboardScreen: React.FC = () => {
  const { colors } = useTheme();
  const { language, t } = useLanguage();
  const { entries } = useFuel();

  // Ordenamos por odómetro por seguridad antes de calcular tramos consecutivos
  const sortedEntries = [...entries].sort((a, b) => a.odometer - b.odometer);

  const efficiencies = sortedEntries.slice(1).map((curr, idx) => {
    const prev = sortedEntries[idx];
    const kmDriven = Math.max(0, curr.odometer - prev.odometer);
    const kmPerGallon = curr.gallons > 0 ? kmDriven / curr.gallons : 0;
    const costPerKm = kmDriven > 0 ? curr.cost / kmDriven : 0;
    return { ...curr, kmDriven, kmPerGallon, costPerKm };
  });

  const avgEfficiency =
    efficiencies.length > 0
      ? efficiencies.reduce((acc, item) => acc + item.kmPerGallon, 0) / efficiencies.length
      : 0;

  const avgCostPerKm =
    efficiencies.length > 0
      ? efficiencies.reduce((acc, item) => acc + item.costPerKm, 0) / efficiencies.length
      : 0;

  const stationStats = efficiencies.reduce<Record<string, { totalKmGal: number; count: number }>>(
    (acc, item) => {
      if (!acc[item.station]) acc[item.station] = { totalKmGal: 0, count: 0 };
      acc[item.station].totalKmGal += item.kmPerGallon;
      acc[item.station].count += 1;
      return acc;
    },
    {}
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Image
        source={require('../../../assets/images/car-hero.png')}
        style={styles.heroImage}
        resizeMode="cover"
      />

      <Text style={[styles.title, { color: colors.text }]}>{t.dashboardTitle}</Text>

      <View
        style={[
          styles.kpiCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>
          {language === 'es' ? 'Rendimiento Promedio' : 'Average Fuel Economy'}
        </Text>
        <Text
          style={[
            styles.kpiValue,
            { color: avgEfficiency >= 35 ? colors.success : colors.warning },
          ]}
        >
          {avgEfficiency.toFixed(2)} km/gal
        </Text>
        <Text style={[styles.kpiSub, { color: colors.textSecondary }]}>
          {language === 'es'
            ? `Costo promedio por km: ${avgCostPerKm.toFixed(2)}`
            : `Average cost per km: ${avgCostPerKm.toFixed(2)}`}
        </Text>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        {language === 'es' ? 'Rendimiento por Gasolinera' : 'Efficiency by Gas Station'}
      </Text>

      {Object.keys(stationStats).length === 0 ? (
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          {language === 'es'
            ? 'Registra al menos dos cargas para calcular el rendimiento por tramo.'
            : 'Log at least two refuels to calculate segment fuel economy.'}
        </Text>
      ) : (
        Object.entries(stationStats).map(([station, stat]) => {
          const avgStation = stat.totalKmGal / stat.count;
          return (
            <View
              key={station}
              style={[
                styles.stationCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.stationName, { color: colors.text }]}>{station}</Text>
              <Text style={[styles.stationMetric, { color: colors.primary }]}>
                {avgStation.toFixed(2)} km/gal
              </Text>
            </View>
          );
        })
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  heroImage: {
    width: '100%',
    height: 160,
    borderRadius: 14,
    marginBottom: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 12,
  },
  kpiCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 18,
  },
  kpiLabel: {
    fontSize: 13,
  },
  kpiValue: {
    fontSize: 28,
    fontWeight: '800',
    marginTop: 4,
  },
  kpiSub: {
    fontSize: 13,
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 19,
  },
  stationCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  stationName: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    marginRight: 10,
  },
  stationMetric: {
    fontSize: 15,
    fontWeight: '700',
  },
});