module.exports = {
  preset: 'jest-expo',
  moduleNameMapper: {
    '^@react-native-async-storage/async-storage$':
      '@react-native-async-storage/async-storage/jest/async-storage-mock',
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|expo-[a-zA-Z0-9-]+|@expo(nent)?/.*|@react-navigation/.*|@reduxjs/toolkit|immer|react-redux)/)',
  ],
};
