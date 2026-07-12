import settingsReducer, { updateSettings, updatePrinter, resetSettings } from '../settingsSlice';

describe('settingsSlice', () => {
  it('merges a partial payload over the existing state', () => {
    const initial = settingsReducer(undefined, { type: '@@INIT' });
    const state = settingsReducer(initial, updateSettings({ shopName: 'My Shop', taxRate: 15 }));

    expect(state.shopName).toBe('My Shop');
    expect(state.taxRate).toBe(15);
    // Untouched fields stay as-is
    expect(state.currency).toBe(initial.currency);
    expect(state.printerSize).toBe(initial.printerSize);
  });

  it('updatePrinter sets the connected printer address and name', () => {
    const state = settingsReducer(undefined, updatePrinter({ address: '00:11:22', name: 'XP-58' }));
    expect(state.connectedPrinterAddress).toBe('00:11:22');
    expect(state.connectedPrinterName).toBe('XP-58');
  });

  it('resetSettings restores the default initial state', () => {
    let state = settingsReducer(undefined, updateSettings({ shopName: 'Changed' }));
    state = settingsReducer(state, resetSettings());
    expect(state.shopName).toBe('O3 Professional Retail');
  });
});
