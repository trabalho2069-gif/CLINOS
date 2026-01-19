import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

export interface DailyRegistry {
  id: string;
  date: string; // YYYY-MM-DD
  sleep: number; // 0-10
  mentalClarity: number; // 0-10
  bodyTension: number; // 0-10
  emotion: 'calm' | 'anxious' | 'sad' | 'happy' | 'neutral';
  markableEvent: string;
  hadDreams: boolean;
  timestamp: number; // milliseconds
}

const STORAGE_KEY = '@clinos_registry';

export function useRegistry() {
  const [registries, setRegistries] = useState<DailyRegistry[]>([]);
  const [loading, setLoading] = useState(true);

  // Load all registries from storage
  const loadRegistries = useCallback(async () => {
    try {
      setLoading(true);
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        setRegistries(JSON.parse(data));
      } else {
        setRegistries([]);
      }
    } catch (error) {
      console.error('Error loading registries:', error);
      setRegistries([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Save a new registry
  const saveRegistry = useCallback(
    async (registry: Omit<DailyRegistry, 'id' | 'timestamp'>) => {
      try {
        const newRegistry: DailyRegistry = {
          ...registry,
          id: `${registry.date}_${Date.now()}`,
          timestamp: Date.now(),
        };

        const updated = [newRegistry, ...registries];
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        setRegistries(updated);
        return newRegistry;
      } catch (error) {
        console.error('Error saving registry:', error);
        throw error;
      }
    },
    [registries]
  );

  // Update an existing registry
  const updateRegistry = useCallback(
    async (id: string, updates: Partial<DailyRegistry>) => {
      try {
        const updated = registries.map((r) =>
          r.id === id ? { ...r, ...updates } : r
        );
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        setRegistries(updated);
      } catch (error) {
        console.error('Error updating registry:', error);
        throw error;
      }
    },
    [registries]
  );

  // Delete a registry
  const deleteRegistry = useCallback(
    async (id: string) => {
      try {
        const updated = registries.filter((r) => r.id !== id);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        setRegistries(updated);
      } catch (error) {
        console.error('Error deleting registry:', error);
        throw error;
      }
    },
    [registries]
  );

  // Get registry for a specific date
  const getRegistryByDate = useCallback(
    (date: string) => {
      return registries.find((r) => r.date === date);
    },
    [registries]
  );

  // Get registries for a date range
  const getRegistriesByDateRange = useCallback(
    (startDate: string, endDate: string) => {
      return registries.filter(
        (r) => r.date >= startDate && r.date <= endDate
      );
    },
    [registries]
  );

  // Get today's date in YYYY-MM-DD format
  const getTodayString = useCallback(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }, []);

  // Load registries on mount
  useEffect(() => {
    loadRegistries();
  }, [loadRegistries]);

  return {
    registries,
    loading,
    saveRegistry,
    updateRegistry,
    deleteRegistry,
    getRegistryByDate,
    getRegistriesByDateRange,
    getTodayString,
    reload: loadRegistries,
  };
}
