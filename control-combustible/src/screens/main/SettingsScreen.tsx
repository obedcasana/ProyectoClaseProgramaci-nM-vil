import React from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { CustomButton } from '../../components/CustomButton';

export const SettingsScreen: React.FC = () => {
  const { mode, colors, toggleTheme } = useTheme();
  const { language, t, toggleLanguage } = useLanguage();
  const { user, signOut } = useAuth();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.userLabel, { color: colors.textSecondary }]}>
          {language === 'es' ? 'Sesión activa:' : 'Active session:'}
        </Text>
        <Text style={[styles.userEmail, { color: colors.text }]}>
          {user?.email ?? 'Usuario'}
        </Text>
      </View>

      <View style={[styles.rowCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.rowTitle, { color: colors.text }]}>{t.themeLabel}</Text>
        <Switch
          value={mode === 'dark'}
          onValueChange={toggleTheme}
          thumbColor={colors.primary}
        />
      </View>

      <View style={[styles.rowCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View>
          <Text style={[styles.rowTitle, { color: colors.text }]}>{t.languageLabel}</Text>
          <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
            {language === 'es' ? 'Actual: Español (ES)' : 'Current: English (EN)'}
          </Text>
        </View>
        <CustomButton
          title={language === 'es' ? 'Cambiar a EN' : 'Switch to ES'}
          onPress={toggleLanguage}
        />
      </View>

      <View style={styles.footer}>
        <CustomButton title={t.logout} onPress={signOut} variant="danger" />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  card: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  userLabel: {
    fontSize: 12,
  },
  userEmail: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  rowCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  rowSub: {
    fontSize: 12,
    marginTop: 2,
  },
  footer: {
    marginTop: 20,
  },
});