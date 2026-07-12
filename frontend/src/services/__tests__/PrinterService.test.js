import PrinterService from '../PrinterService';

const baseSettings = {
  shopName: 'O3 Retail Terminal',
  shopAddress: 'Colombo, Sri Lanka',
  shopPhone: '077 123 4567',
  shopGstNumber: '',
  currency: 'Rs.',
  printerSize: '58mm',
  taxType: 'GST',
  taxRate: 8,
  showDiscountOnInvoice: true,
  listProductsSeparately: false,
  showCustomerDetailsOnInvoice: true,
};

const cartItems = [{ id: 1, name: 'Widget', price: 100, quantity: 2 }];

describe('PrinterService.stripPrintTags', () => {
  it('removes the <C>/<B>/<R> BLE printer tags', () => {
    const raw = '<C><B>HELLO</B></C>\n<R>Total</R>\n';
    expect(PrinterService.stripPrintTags(raw)).toBe('HELLO\nTotal\n');
  });
});

describe('PrinterService.generateReceiptText', () => {
  it('uses a 32-char separator for 58mm paper and 48-char for 80mm', () => {
    const text58 = PrinterService.generateReceiptText(cartItems, 200, 16, 216, 0, {
      ...baseSettings,
      printerSize: '58mm',
    });
    const text80 = PrinterService.generateReceiptText(cartItems, 200, 16, 216, 0, {
      ...baseSettings,
      printerSize: '80mm',
    });

    expect(text58).toContain('-'.repeat(32));
    expect(text58).not.toContain('-'.repeat(48));
    expect(text80).toContain('-'.repeat(48));
  });

  it('omits the discount line when there is no discount', () => {
    const text = PrinterService.generateReceiptText(cartItems, 200, 16, 216, 0, baseSettings);
    expect(text).not.toContain('Discount:');
  });

  it('shows the discount line when showDiscountOnInvoice is true and discountAmount > 0', () => {
    const text = PrinterService.generateReceiptText(cartItems, 200, 16, 196, 20, baseSettings);
    expect(text).toContain('Discount:');
  });

  it('hides the discount line when showDiscountOnInvoice is false, even with a discount', () => {
    const text = PrinterService.generateReceiptText(cartItems, 200, 16, 196, 20, {
      ...baseSettings,
      showDiscountOnInvoice: false,
    });
    expect(text).not.toContain('Discount:');
  });

  it('labels the tax line using taxType and taxRate from settings', () => {
    const text = PrinterService.generateReceiptText(cartItems, 200, 16, 216, 0, {
      ...baseSettings,
      taxType: 'VAT',
      taxRate: 15,
    });
    expect(text).toContain('VAT (15%):');
  });

  it('includes the shop name and grand total', () => {
    const text = PrinterService.generateReceiptText(cartItems, 200, 16, 216, 0, baseSettings);
    expect(text).toContain('O3 RETAIL TERMINAL');
    expect(text).toContain('216.00');
  });
});
