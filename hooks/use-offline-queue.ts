import { useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Network from 'expo-network';
import { trpc } from '@/lib/trpc';
import { useAuth } from './use-auth';

export type QueueOperation = 
  | { type: 'create'; data: any }
  | { type: 'update'; id: number; data: any }
  | { type: 'delete'; id: number };

interface QueueItem {
  id: string;
  operation: QueueOperation;
  timestamp: number;
  retries: number;
  maxRetries: number;
}

const QUEUE_STORAGE_KEY = '@clinos_offline_queue';
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000; // 1 second, increases exponentially

export function useOfflineQueue() {
  const { isAuthenticated } = useAuth();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Load queue from storage on mount
  useEffect(() => {
    const loadQueue = async () => {
      try {
        const stored = await AsyncStorage.getItem(QUEUE_STORAGE_KEY);
        if (stored) {
          setQueue(JSON.parse(stored));
        }
      } catch (error) {
        console.error('Error loading offline queue:', error);
      }
    };

    loadQueue();
  }, []);

  // Monitor network status
  useEffect(() => {
    const checkNetworkStatus = async () => {
      try {
        const state = await Network.getNetworkStateAsync();
        const online = !!(state.isConnected && (state.isInternetReachable ?? true));
        setIsOnline(online);

        // If we just came online and have queued items, try to sync
        if (online && queue.length > 0 && isAuthenticated) {
          setTimeout(() => syncQueue(), 500);
        }
      } catch (error) {
        console.error('Error checking network status:', error);
      }
    };

    checkNetworkStatus();

    // Check network status every 5 seconds
    const interval = setInterval(checkNetworkStatus, 5000);
    return () => clearInterval(interval);
  }, [queue.length, isAuthenticated]);

  // Add operation to queue
  const addToQueue = useCallback(
    async (operation: QueueOperation) => {
      try {
        const newItem: QueueItem = {
          id: `${Date.now()}_${Math.random()}`,
          operation,
          timestamp: Date.now(),
          retries: 0,
          maxRetries: MAX_RETRIES,
        };

        const updatedQueue = [...queue, newItem];
        setQueue(updatedQueue);
        await AsyncStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(updatedQueue));

        // Try to sync immediately if online
        if (isOnline && isAuthenticated) {
          setTimeout(() => syncQueue(), 100);
        }

        return newItem.id;
      } catch (error) {
        console.error('Error adding to queue:', error);
        throw error;
      }
    },
    [queue, isOnline, isAuthenticated]
  );

  // Process a single queue item
  const processQueueItem = useCallback(
    async (item: QueueItem): Promise<boolean> => {
      try {
        const { operation } = item;

        switch (operation.type) {
          case 'create':
            await (trpc.registries.create as any).mutate(operation.data);
            break;
          case 'update':
            await (trpc.registries.update as any).mutate({
              id: operation.id,
              ...operation.data,
            });
            break;
          case 'delete':
            await (trpc.registries.delete as any).mutate({ id: operation.id });
            break;
        }

        return true;
      } catch (error) {
        console.error('Error processing queue item:', error);
        return false;
      }
    },
    []
  );

  // Sync entire queue
  const syncQueue = useCallback(async () => {
    if (!isOnline || !isAuthenticated || queue.length === 0 || isSyncing) {
      return;
    }

    try {
      setIsSyncing(true);
      setSyncError(null);

      const itemsToProcess = [...queue];
      let successCount = 0;
      const itemsToRemove: string[] = [];

      for (const item of itemsToProcess) {
        // Calculate exponential backoff
        const delayMs = RETRY_DELAY_MS * Math.pow(2, item.retries);
        const timeSinceCreation = Date.now() - item.timestamp;

        // Skip if we haven't waited long enough for this retry
        if (timeSinceCreation < delayMs) {
          continue;
        }

        const success = await processQueueItem(item);

        if (success) {
          itemsToRemove.push(item.id);
          successCount++;
        } else if (item.retries < item.maxRetries) {
          // Update retry count
          const updatedQueue = queue.map((q) =>
            q.id === item.id ? { ...q, retries: q.retries + 1 } : q
          );
          setQueue(updatedQueue);
          await AsyncStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(updatedQueue));
        } else {
          // Max retries exceeded, remove from queue
          itemsToRemove.push(item.id);
          setSyncError(`Failed to sync item ${item.id} after ${MAX_RETRIES} retries`);
        }
      }

      // Remove successfully synced items
      if (itemsToRemove.length > 0) {
        const updatedQueue = queue.filter((item) => !itemsToRemove.includes(item.id));
        setQueue(updatedQueue);
        await AsyncStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(updatedQueue));
      }

      if (successCount > 0) {
        console.log(`Successfully synced ${successCount} items`);
      }

      setIsSyncing(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setSyncError(errorMessage);
      setIsSyncing(false);
      console.error('Error syncing queue:', error);
    }
  }, [queue, isOnline, isAuthenticated, isSyncing, processQueueItem]);

  // Clear queue (for testing or manual reset)
  const clearQueue = useCallback(async () => {
    try {
      setQueue([]);
      await AsyncStorage.removeItem(QUEUE_STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing queue:', error);
    }
  }, []);

  return {
    queue,
    isOnline,
    isSyncing,
    syncError,
    addToQueue,
    syncQueue,
    clearQueue,
    queueLength: queue.length,
  };
}
