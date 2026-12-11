import React from 'react';
import { AuthProvider } from './src/contexts/AuthContext';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { LanguageProvider } from './src/contexts/LanguageContext';
import { FuelProvider } from './src/contexts/FuelContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <FuelProvider>
            <AppNavigator />
          </FuelProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}