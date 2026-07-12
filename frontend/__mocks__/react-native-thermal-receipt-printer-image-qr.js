export const BLEPrinter = {
  init: jest.fn().mockResolvedValue(),
  getDeviceList: jest.fn().mockResolvedValue([]),
  connectPrinter: jest.fn().mockResolvedValue(),
  printText: jest.fn().mockResolvedValue(),
  printImage: jest.fn().mockResolvedValue(),
};
