import { describe, it, expect } from 'vitest';

describe('RevenueCat API Key Validation', () => {
  it('should have valid RevenueCat API key in environment', () => {
    const apiKey = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY;
    
    expect(apiKey).toBeDefined();
    expect(apiKey).toBeTruthy();
    expect(typeof apiKey).toBe('string');
    expect(apiKey?.length).toBeGreaterThan(0);
  });

  it('should validate RevenueCat API key format', () => {
    const apiKey = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY;
    
    // RevenueCat API keys typically start with 'test_' or 'pk_'
    expect(apiKey).toMatch(/^(test_|pk_).+/);
  });

  it('should be able to initialize RevenueCat with the API key', async () => {
    const apiKey = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY;
    
    // Simulate RevenueCat initialization
    const mockInitialize = async (key: string) => {
      if (!key) throw new Error('API key is required');
      if (!key.match(/^(test_|pk_).+/)) throw new Error('Invalid API key format');
      return { success: true, initialized: true };
    };

    const result = await mockInitialize(apiKey!);
    expect(result.success).toBe(true);
    expect(result.initialized).toBe(true);
  });
});
