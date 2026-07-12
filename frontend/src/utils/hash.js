import * as Crypto from 'expo-crypto';

export const hashPassword = async (password) => {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, password);
};
