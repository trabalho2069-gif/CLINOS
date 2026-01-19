'use client';

import Purchases, {
  PurchasesOffering,
  PurchasesPackage,
  PurchasesEntitlementInfo,
} from 'react-native-purchases';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

const REVENUECAT_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY || '';

interface RevenueCatState {
  isInitialized: boolean;
  isLoading: boolean;
  offerings: { [key: string]: PurchasesOffering } | null;
  premiumPackage: PurchasesPackage | null;
  isPremium: boolean;
  error: string | null;
}

const PREMIUM_ENTITLEMENT_ID = 'premium';

// Mock package for development
const MOCK_PREMIUM_PACKAGE: any = {
  identifier: 'clinos_premium_monthly_mock',
  packageType: 'MONTHLY',
  product: {
    identifier: 'clinos_premium_monthly_mock',
    description: 'CLINOS Premium - Acesso completo a todos os recursos',
    title: 'CLINOS Premium',
    price: 9.99,
    currency: 'BRL',
    rawPrice: 9.99,
    priceString: 'R$ 9,99',
    currencyCode: 'BRL',
  },
};

export function useRevenueCat() {
  const [state, setState] = useState<RevenueCatState>({
    isInitialized: false,
    isLoading: true,
    offerings: null,
    premiumPackage: null,
    isPremium: false,
    error: null,
  });

  // Initialize RevenueCat on mount
  useEffect(() => {
    initializeRevenueCat();
  }, []);

  const initializeRevenueCat = useCallback(async () => {
    try {
      if (!REVENUECAT_API_KEY) {
        throw new Error('RevenueCat API key not configured');
      }

      // Initialize RevenueCat
      await Purchases.configure({
        apiKey: REVENUECAT_API_KEY,
      });

      // Check current entitlements
      await checkPremiumStatus();

      // Fetch offerings
      await fetchOfferings();

      setState((prev) => ({
        ...prev,
        isInitialized: true,
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to initialize RevenueCat';
      console.error('RevenueCat initialization error:', errorMessage);
      
      // Use mock package as fallback
      setState((prev) => ({
        ...prev,
        isInitialized: false,
        isLoading: false,
        error: errorMessage,
        premiumPackage: MOCK_PREMIUM_PACKAGE,
      }));
    }
  }, []);

  const checkPremiumStatus = useCallback(async () => {
    try {
      const customerInfo = await Purchases.getCustomerInfo();
      const isPremium = customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID] !== undefined;

      setState((prev) => ({
        ...prev,
        isPremium,
      }));

      // Persist to AsyncStorage
      if (isPremium) {
        await AsyncStorage.setItem(
          '@clinos_premium_status',
          JSON.stringify({
            isPremium: true,
            plan: 'premium',
            upgradedAt: new Date().toISOString(),
          })
        );
      }

      return isPremium;
    } catch (error) {
      console.error('Error checking premium status:', error);
      return false;
    }
  }, []);

  const fetchOfferings = useCallback(async () => {
    try {
      const offerings = await Purchases.getOfferings();

      if (offerings.current) {
        const premiumPackage = offerings.current.availablePackages.find(
          (pkg) => pkg.identifier === 'premium_monthly' || pkg.identifier === 'premium'
        );

        setState((prev) => ({
          ...prev,
          offerings: offerings.all,
          premiumPackage: premiumPackage || MOCK_PREMIUM_PACKAGE,
        }));
      } else {
        console.warn('No offerings available, using mock package for development');
        setState((prev) => ({
          ...prev,
          offerings: {},
          premiumPackage: MOCK_PREMIUM_PACKAGE,
        }));
      }
    } catch (error) {
      console.error('Error fetching offerings:', error);
      console.warn('Using mock package for development due to error');
      setState((prev) => ({
        ...prev,
        premiumPackage: MOCK_PREMIUM_PACKAGE,
      }));
    }
  }, []);

  const purchasePremium = useCallback(async (packageToPurchase?: PurchasesPackage) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      const pkg = packageToPurchase || state.premiumPackage;
      if (!pkg) {
        throw new Error('No premium package available');
      }

      // For mock package, simulate successful purchase
      if (pkg.identifier === 'clinos_premium_monthly_mock') {
        console.log('Mock purchase successful');
        await AsyncStorage.setItem(
          '@clinos_premium_status',
          JSON.stringify({
            isPremium: true,
            plan: 'premium',
            upgradedAt: new Date().toISOString(),
          })
        );
        setState((prev) => ({
          ...prev,
          isPremium: true,
          isLoading: false,
        }));
        return { success: true, message: 'Mock purchase successful' };
      }

      // Real purchase with RevenueCat
      const purchaseResult = await Purchases.purchasePackage(pkg);
      const isPremium = purchaseResult.customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID] !== undefined;

      setState((prev) => ({
        ...prev,
        isPremium,
        isLoading: false,
      }));

      return { success: isPremium, message: isPremium ? 'Purchase successful' : 'Purchase failed' };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Purchase failed';
      console.error('Purchase error:', errorMessage);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      return { success: false, message: errorMessage };
    }
  }, [state.premiumPackage]);

  const restorePurchases = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));
      const customerInfo = await Purchases.restorePurchases();
      const isPremium = customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID] !== undefined;

      setState((prev) => ({
        ...prev,
        isPremium,
        isLoading: false,
      }));

      return { success: isPremium, message: isPremium ? 'Purchases restored' : 'No purchases found' };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Restore failed';
      console.error('Restore purchases error:', errorMessage);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      return { success: false, message: errorMessage };
    }
  }, []);

  const getPrice = useCallback(() => {
    return state.premiumPackage?.product?.priceString || 'R$ 9,99';
  }, [state.premiumPackage]);

  return {
    ...state,
    purchasePremium,
    restorePurchases,
    getPrice,
  };
}
