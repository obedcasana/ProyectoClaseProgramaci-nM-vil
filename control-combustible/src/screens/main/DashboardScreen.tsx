import React from 'react';
import { Text, StyleSheet, ScrollView, Image, View } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useFuel } from '../../contexts/FuelContext';
import { MetricCard, MetricTone } from '../../components/MetricCard';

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

  const avgTone: MetricTone =
    avgEfficiency <= 0 ? 'info' : avgEfficiency >= 35 ? 'good' : 'warning';

  const avgBadgeText =
    avgEfficiency <= 0
      ? language === 'es'
        ? 'Sin datos'
        : 'No data'
      : avgEfficiency >= 35
        ? language === 'es'
          ? 'Óptimo'
          : 'Optimal'
        : language === 'es'
          ? 'Revisar'
          : 'Check';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View
        style={[
          styles.heroCard,
          { backgroundColor: '#FFFFFF', borderColor: colors.border ?? colors.card },
        ]}
      >
        <Image
          source={require('../../assets/images/gasolina.png')}
          style={styles.heroImage}
          resizeMode="contain"
        />
      </View>

      <Text style={[styles.title, { color: colors.text }]}>{t.dashboardTitle}</Text>

      <MetricCard
        title={language === 'es' ? 'Rendimiento Promedio' : 'Average Fuel Economy'}
        value={avgEfficiency.toFixed(2)}
        unit="km/gal"
        tone={avgTone}
        badgeText={avgBadgeText}
        description={
          language === 'es'
            ? `Costo promedio por km: ${avgCostPerKm.toFixed(2)}`
            : `Average cost per km: ${avgCostPerKm.toFixed(2)}`
        }
      />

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
        <View>
          {Object.entries(stationStats).map(([station, stat]) => {
            const avgStation = stat.totalKmGal / stat.count;
            const stationTone: MetricTone = avgStation >= 35 ? 'good' : 'warning';

            return (
              <MetricCard
                key={station}
                title={station}
                value={avgStation.toFixed(2)}
                unit="km/gal"
                tone={stationTone}
                badgeText={`${stat.count} ${
                  stat.count === 1
                    ? language === 'es'
                      ? 'tramo'
                      : 'leg'
                    : language === 'es'
                      ? 'tramos'
                      : 'legs'
                }`}
              />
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
  heroCard: {
    width: '100%',
    height: 176,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    marginBottom: 14,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 19,
  },
});