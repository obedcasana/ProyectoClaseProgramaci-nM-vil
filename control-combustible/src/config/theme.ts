export interface ThemeColors {
  background: string;
  card: string;
  text: string;
  textSecondary: string;
  primary: string;
  border: string;
  error: string;
  success: string;
  warning: string;
}

export const LightTheme: ThemeColors = {
  background: '#F4F6F8',
  card: '#FFFFFF',
  text: '#1A202C',
  textSecondary: '#4A5568',
  primary: '#0066CC',
  border: '#CBD5E0',
  error: '#E53E3E',
  success: '#38A169',
  warning: '#DD6B20',
};

export const DarkTheme: ThemeColors = {
  background: '#121212',
  card: '#1E1E1E',
  text: '#F7FAFC',
  textSecondary: '#A0AEC0',
  primary: '#4DA3FF',
  border: '#2D3748',
  error: '#FC8181',
  success: '#68D391',
  warning: '#F6AD55',
};