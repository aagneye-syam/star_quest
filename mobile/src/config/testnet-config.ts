// Testnet configuration for StarQuest
// WARNING: Never commit real private keys to version control!

export const TESTNET_CONFIG = {
  // Hedera Testnet Configuration
  ACCOUNT_ID: '0.0.6916632',
  EVM_ADDRESS: '0x538f1a5607d0a4e80caa41223c2d419b05352402',
  
  // Replace this with your actual private key for testing
  // In production, this should come from secure environment variables or encrypted storage
  PRIVATE_KEY: process.env.EXPO_PUBLIC_TESTNET_PRIVATE_KEY || '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
  
  // Network configuration
  RPC_URL: 'https://testnet.hashio.io/api',
  CHAIN_ID: 296, // Hedera Testnet
  
  // Contract addresses (update with your deployed contracts)
  CONTRACTS: {
    STARQUEST: '0xBE37915340633f6E417EdE7Af996bE073eA269fE',
  },
  
  // Gas configuration
  GAS_LIMIT: 500000,
  GAS_PRICE: '20000000000', // 20 gwei
} as const;

// Helper function to validate private key format
export function validatePrivateKey(key: string): boolean {
  return /^0x[a-fA-F0-9]{64}$/.test(key);
}

// Helper function to get private key with validation
export function getTestnetPrivateKey(): string {
  const key = TESTNET_CONFIG.PRIVATE_KEY;
  
  if (!validatePrivateKey(key)) {
    console.warn('⚠️ Invalid private key format, using demo key');
    return '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef';
  }
  
  return key;
}
