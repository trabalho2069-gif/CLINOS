import { useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { trpc } from '@/lib/trpc';
import { useAuth } from './use-auth';
import { useRegistry, type DailyRegistry } from './use-registry';

const SYNC_METADATA_KEY = '@clinos_sync_metadata';
const DEVICE_ID_KEY = '@clinos_device_id';

interface SyncMetadata {
  lastSyncTime: string;
  deviceId: string;
}

export function useSync() {
  const { isAuthenticated } = useAuth();
  const { registries, saveRegistry, updateRegistry, deleteRegistry } = useRegistry();
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Get or create device ID
  const getDeviceId = useCallback(async () => {
    let deviceId = await AsyncStorage.getItem(DEVICE_ID_KEY);
    if (!deviceId) {
      deviceId = `device-${Date.now()}`;
      await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);
    }
    return deviceId;
  }, []);

  // Load sync metadata from local storage
  useEffect(() => {
    const loadSyncMetadata = async () => {
      try {
        const metadata = await AsyncStorage.getItem(SYNC_METADATA_KEY);
        if (metadata) {
          const parsed: SyncMetadata = JSON.parse(metadata);
          setLastSyncTime(parsed.lastSyncTime);
        }
      } catch (error) {
        console.error('Error loading sync metadata:', error);
      }
    };

    loadSyncMetadata();
  }, []);

  // Save sync metadata to local storage
  const saveSyncMetadata = useCallback(async (time: string) => {
    try {
      const deviceId = await getDeviceId();
      const metadata: SyncMetadata = {
        lastSyncTime: time,
        deviceId,
      };
      await AsyncStorage.setItem(SYNC_METADATA_KEY, JSON.stringify(metadata));
      setLastSyncTime(time);
    } catch (error) {
      console.error('Error saving sync metadata:', error);
    }
  }, [getDeviceId]);

  // Sync registries with server
  const syncRegistries = useCallback(async () => {
    if (!isAuthenticated) {
      setSyncError('User not authenticated');
      return false;
    }

    try {
      setIsSyncing(true);
      setSyncError(null);

      const deviceId = await getDeviceId();

      // Get updated registries from server
      if (lastSyncTime) {
        try {
          const serverRegistries = await (trpc.registries.listSinceSync as any).query({
            lastSyncTime,
          });

          // Merge server registries with local ones
          for (const serverReg of serverRegistries) {
            const localReg = registries.find((r: any) => r.date === serverReg.date);
            if (!localReg) {
              // Server has a registry we don't have, save it locally
              const convertedReg = {
                date: serverReg.date,
                sleep: serverReg.sleep / 10,
                mentalClarity: serverReg.mentalClarity / 10,
                bodyTension: serverReg.bodyTension / 10,
                emotion: serverReg.emotion as any,
                markableEvent: serverReg.markableEvent || '',
                hadDreams: serverReg.hadDreams === 1,
              };
              await saveRegistry(convertedReg);
            }
          }
        } catch (error) {
          console.error('Error fetching server registries:', error);
        }
      } else {
        // Initial sync - get all registries
        try {
          const allServerRegistries = await (trpc.registries.list as any).query();

          for (const serverReg of allServerRegistries) {
            const localReg = registries.find((r: any) => r.date === serverReg.date);
            if (!localReg) {
              const convertedReg = {
                date: serverReg.date,
                sleep: serverReg.sleep / 10,
                mentalClarity: serverReg.mentalClarity / 10,
                bodyTension: serverReg.bodyTension / 10,
                emotion: serverReg.emotion as any,
                markableEvent: serverReg.markableEvent || '',
                hadDreams: serverReg.hadDreams === 1,
              };
              await saveRegistry(convertedReg);
            }
          }
        } catch (error) {
          console.error('Error fetching all server registries:', error);
        }
      }

      // Upload local registries to server
      for (const localReg of registries) {
        try {
          // Check if registry exists on server by date
          const allServerRegistries = await (trpc.registries.list as any).query();
          const exists = allServerRegistries.find((r: any) => r.date === localReg.date);

          if (exists) {
            // Update existing registry
            await (trpc.registries.update as any).mutate({
              id: exists.id,
              sleep: localReg.sleep,
              mentalClarity: localReg.mentalClarity,
              bodyTension: localReg.bodyTension,
              emotion: localReg.emotion,
              markableEvent: localReg.markableEvent,
              hadDreams: localReg.hadDreams,
            });
          } else {
            // Create new registry
            await (trpc.registries.create as any).mutate({
              date: localReg.date,
              sleep: localReg.sleep,
              mentalClarity: localReg.mentalClarity,
              bodyTension: localReg.bodyTension,
              emotion: localReg.emotion,
              markableEvent: localReg.markableEvent,
              hadDreams: localReg.hadDreams,
            });
          }
        } catch (error) {
          console.error('Error syncing registry:', localReg.date, error);
        }
      }

      // Update sync metadata
      try {
        await (trpc.registries.updateSyncMetadata as any).mutate({ deviceId });
      } catch (error) {
        console.error('Error updating sync metadata:', error);
      }

      await saveSyncMetadata(new Date().toISOString());

      setIsSyncing(false);
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setSyncError(errorMessage);
      setIsSyncing(false);
      console.error('Sync error:', error);
      return false;
    }
  }, [isAuthenticated, registries, lastSyncTime, getDeviceId, saveSyncMetadata, saveRegistry]);

  return {
    isSyncing,
    lastSyncTime,
    syncError,
    syncRegistries,
  };
}
