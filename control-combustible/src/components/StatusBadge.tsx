import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

export type BadgeSeverity = 'ok' | 'soon' | 'overdue' | 'info';

interface StatusBadgeProps {
  label: string;
  severity?: BadgeSeverity;
  style?: ViewStyle;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  severity = 'info',
  style,
}) => {
  const { colors } = useTheme();

  const severityColorMap: Record<BadgeSeverity, string> = {
    ok: colors.success,
    soon: colors.warning,
    overdue: colors.error,
    info: colors.primary,
  };

  const accentColor = severityColorMap[severity];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: `${accentColor}22`,
          borderColor: accentColor,
        },
        style,
      ]}
    >
      <View style={[styles.dot, { backgroundColor: accentColor }]} />
      <Text style={[styles.text, { color: accentColor }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});