import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface FuelEntry {
  id: string;
  station: string;
  odometer: number;
  gallons: number;
  cost: number;
  pressureHpa?: number;
  createdAt: string;
}

const DEFAULT_ENTRIES: FuelEntry[] = [
  { id: '1', station: 'Uno Circunvalación', odometer: 42000, gallons: 9.5, cost: 1050, createdAt: '2026-10-01' },
  { id: '2', station: 'Uno Circunvalación', odometer: 42380, gallons: 9.2, cost: 1015, createdAt: '2026-10-12' },
  { id: '3', station: 'Texaco Blvd. del Norte', odometer: 42710, gallons: 9.8, cost: 1090, createdAt: '2026-10-24' },
];

interface FuelContextType {
  entries: FuelEntry[];
  addEntry: (entry: Omit<FuelEntry, 'id' | 'createdAt'>) => Promise<void>;
}

const FuelContext = createContext<FuelContextType>({} as FuelContextType);

export const FuelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [entries, setEntries] = useState<FuelEntry[]>(DEFAULT_ENTRIES);

  useEffect(() => {
    AsyncStorage.getItem('@fuel_entries').then((raw) => {
      if (raw) {
        const parsed: FuelEntry[] = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setEntries(parsed);
        }
      }
    });
  }, []);

  const addEntry = async (entry: Omit<FuelEntry, 'id' | 'createdAt'>) => {
    const newEntry: FuelEntry = {
      ...entry,
      id: Date.now().toString(),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const updated = [...entries, newEntry].sort((a, b) => a.odometer - b.odometer);
    setEntries(updated);
    await AsyncStorage.setItem('@fuel_entries', JSON.stringify(updated));
  };

  return (
    <FuelContext.Provider value={{ entries, addEntry }}>
      {children}
    </FuelContext.Provider>
  );
};

export const useFuel = () => useContext(FuelContext);