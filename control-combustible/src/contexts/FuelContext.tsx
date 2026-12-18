import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../config/supabase';
import { useAuth } from './AuthContext';

export interface FuelEntry {
  id: string;
  station: string;
  odometer: number;
  gallons: number;
  cost: number;
  pressureHpa?: number;
  createdAt: string;
}

interface FuelEntryRow {
  id: string;
  station: string;
  odometer: number | string;
  gallons: number | string;
  cost: number | string;
  pressure_hpa: number | string | null;
  created_at: string;
}

const mapRowToEntry = (row: FuelEntryRow): FuelEntry => ({
  id: row.id,
  station: row.station,
  odometer: Number(row.odometer),
  gallons: Number(row.gallons),
  cost: Number(row.cost),
  pressureHpa: row.pressure_hpa !== null ? Number(row.pressure_hpa) : undefined,
  createdAt: row.created_at.slice(0, 10),
});

interface FuelContextType {
  entries: FuelEntry[];
  loading: boolean;
  addEntry: (entry: Omit<FuelEntry, 'id' | 'createdAt'>) => Promise<void>;
  refreshEntries: () => Promise<void>;
  clearEntries: () => Promise<void>;
}

const FuelContext = createContext<FuelContextType>({} as FuelContextType);

export const FuelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [entries, setEntries] = useState<FuelEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshEntries = useCallback(async () => {
    if (!user) {
      setEntries([]);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('fuel_entries')
        .select('id, station, odometer, gallons, cost, pressure_hpa, created_at')
        .eq('user_id', user.id)
        .order('odometer', { ascending: true });

      if (error) throw error;

      setEntries((data as FuelEntryRow[]).map(mapRowToEntry));
    } catch (error) {
      console.error('Error cargando fuel_entries:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshEntries();
  }, [refreshEntries]);

  const syncVehicleOdometer = async (userId: string, newOdometer: number) => {
    try {
      const { data: profile, error: fetchError } = await supabase
        .from('vehicle_profiles')
        .select('current_odometer')
        .eq('user_id', userId)
        .maybeSingle();

      if (fetchError) throw fetchError;

      const currentSavedKm = profile ? Number(profile.current_odometer) : 0;

      if (!profile || newOdometer > currentSavedKm) {
        const { error: upsertError } = await supabase
          .from('vehicle_profiles')
          .upsert(
            {
              user_id: userId,
              current_odometer: newOdometer,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id' }
          );

        if (upsertError) throw upsertError;
      }
    } catch (error) {
      console.error('No se pudo sincronizar automáticamente el odómetro:', error);
    }
  };

  const addEntry = async (entry: Omit<FuelEntry, 'id' | 'createdAt'>) => {
    if (!user) {
      throw new Error('Debes iniciar sesión para registrar una carga.');
    }

    const { data, error } = await supabase
      .from('fuel_entries')
      .insert([
        {
          user_id: user.id,
          station: entry.station.trim(),
          odometer: entry.odometer,
          gallons: entry.gallons,
          cost: entry.cost,
          pressure_hpa: entry.pressureHpa ?? null,
        },
      ])
      .select('id, station, odometer, gallons, cost, pressure_hpa, created_at')
      .single();

    if (error) throw error;

    const newEntry = mapRowToEntry(data as FuelEntryRow);
    setEntries((prev) =>
      [...prev, newEntry].sort((a, b) => a.odometer - b.odometer)
    );

    await syncVehicleOdometer(user.id, newEntry.odometer);
  };

  const clearEntries = async () => {
    if (!user) return;

    const { error } = await supabase
      .from('fuel_entries')
      .delete()
      .eq('user_id', user.id);

    if (error) throw error;

    setEntries([]);
  };

  return (
    <FuelContext.Provider
      value={{ entries, loading, addEntry, refreshEntries, clearEntries }}
    >
      {children}
    </FuelContext.Provider>
  );
};

export const useFuel = () => useContext(FuelContext);