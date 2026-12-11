// src/contexts/LanguageContext.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Language = 'es' | 'en';

const translations = {
  es: {
    dashboardTitle: 'Rendimiento Vehicular',
    refuelTab: 'Cargar',
    maintenanceTab: 'Mantenimiento',
    settingsTab: 'Ajustes',
    registerRefuel: 'Registrar Carga de Combustible',
    odometerPlaceholder: 'Kilometraje actual (km)',
    gallonsPlaceholder: 'Galones / Litros cargados',
    pricePlaceholder: 'Costo total',
    detectStation: 'Detectar Gasolinera (GPS)',
    atmosphericDiagnosis: 'Diagnóstico Atmosférico',
    logout: 'Cerrar Sesión',
    themeLabel: 'Modo Oscuro',
    languageLabel: 'Idioma (Español / Inglés)',
  },
  en: {
    dashboardTitle: 'Vehicle Efficiency',
    refuelTab: 'Refuel',
    maintenanceTab: 'Maintenance',
    settingsTab: 'Settings',
    registerRefuel: 'Log Fuel Refill',
    odometerPlaceholder: 'Current Odometer (km)',
    gallonsPlaceholder: 'Gallons / Liters filled',
    pricePlaceholder: 'Total cost',
    detectStation: 'Detect Gas Station (GPS)',
    atmosphericDiagnosis: 'Atmospheric Diagnosis',
    logout: 'Log Out',
    themeLabel: 'Dark Mode',
    languageLabel: 'Language (Spanish / English)',
  },
};

interface LanguageContextType {
  language: Language;
  t: typeof translations.es;
  toggleLanguage: () => void;
}

const LanguageContext = createContext<LanguageContextType>({} as LanguageContextType);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('es');

  useEffect(() => {
    AsyncStorage.getItem('@app_lang').then((saved) => {
      if (saved === 'es' || saved === 'en') setLanguage(saved);
    });
  }, []);

  const toggleLanguage = async () => {
    const next = language === 'es' ? 'en' : 'es';
    setLanguage(next);
    await AsyncStorage.setItem('@app_lang', next);
  };

  return (
    <LanguageContext.Provider value={{ language, t: translations[language], toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);