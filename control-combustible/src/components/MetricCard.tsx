import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { StatusBadge, BadgeSeverity } from './StatusBadge';

export type MetricTone = 'good' | 'warning' | 'danger' | 'info';

export interface MetricCardProps {
  title: string;
  value: string;
  unit: string;
  tone?: MetricTone;
  badgeText?: string;
  description?: string;
  style?: ViewStyle;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  tone = 'info',
  badgeText,
  description,
  style,
}) => {
  const { colors } = useTheme();

  const toneToSeverity: Record<MetricTone, BadgeSeverity> = {
    good: 'ok',
    warning: 'soon',
    danger: 'overdue',
    info: 'info',
  };

  const indicatorColorMap: Record<MetricTone, string> = {
    good: colors.success,
    warning: colors.warning,
    danger: colors.error,
    info: colors.primary,
  };

  const indicatorColor = indicatorColorMap[tone];
  const severity = toneToSeverity[tone];

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderLeftWidth: 4,
          borderLeftColor: indicatorColor,
        },
        style,
      ]}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.textSecondary }]} numberOfLines={1}>
          {title}
        </Text>
        {badgeText ? <StatusBadge label={badgeText} severity={severity} /> : null}
      </View>

      <View style={styles.metricRow}>
        <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
        <Text style={[styles.unit, { color: colors.primary }]}>{unit}</Text>
      </View>

      {description ? (
        <Text style={[styles.description, { color: colors.textSecondary }]}>
          {description}
        </Text>
      ) : null}
    </View>
  );
};

export default MetricCard;

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 8,
  },
  value: {
    fontSize: 28,
    fontWeight: '700',
    marginRight: 6,
  },
  unit: {
    fontSize: 14,
    fontWeight: '600',
  },
  description: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 6,
  },
});