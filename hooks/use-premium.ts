import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type PlanType = 'free' | 'premium';

interface PremiumState {
  plan: PlanType;
  isPremium: boolean;
  upgradedAt: string | null;
}

const PREMIUM_KEY = 'clinos_premium_plan';

export function usePremium() {
  const [state, setState] = useState<PremiumState>({
    plan: 'free',
    isPremium: false,
    upgradedAt: null,
  });

  const [isLoading, setIsLoading] = useState(true);

  // Load premium status on mount
  useEffect(() => {
    loadPremiumStatus();
  }, []);

  const loadPremiumStatus = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(PREMIUM_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        setState({
          plan: data.plan || 'free',
          isPremium: data.plan === 'premium',
          upgradedAt: data.upgradedAt || null,
        });
      } else {
        setState({
          plan: 'free',
          isPremium: false,
          upgradedAt: null,
        });
      }
    } catch (error) {
      console.error('Error loading premium status:', error);
      setState({
        plan: 'free',
        isPremium: false,
        upgradedAt: null,
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const upgradeToPremium = useCallback(async () => {
    try {
      const premiumData = {
        plan: 'premium',
        upgradedAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(PREMIUM_KEY, JSON.stringify(premiumData));
      setState({
        plan: 'premium',
        isPremium: true,
        upgradedAt: premiumData.upgradedAt,
      });
      return true;
    } catch (error) {
      console.error('Error upgrading to premium:', error);
      return false;
    }
  }, []);

  const downgradeToFree = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(PREMIUM_KEY);
      setState({
        plan: 'free',
        isPremium: false,
        upgradedAt: null,
      });
      return true;
    } catch (error) {
      console.error('Error downgrading to free:', error);
      return false;
    }
  }, []);

  return {
    plan: state.plan,
    isPremium: state.isPremium,
    upgradedAt: state.upgradedAt,
    isLoading,
    upgradeToPremium,
    downgradeToFree,
  };
}
