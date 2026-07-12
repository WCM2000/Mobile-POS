

import cartReducer, {
  addToCart,
  removeFromCart,
  updateQuantity,
  applyCartConfig,
  clearCart,
} from '../cartSlice';

const product = (overrides = {}) => ({ id: 1, name: 'Widget', price: 100, ...overrides });

describe('cartSlice', () => {
  it('adds a new item with quantity 1 and recalculates totals', () => {
    const state = cartReducer(undefined, addToCart(product()));
    expect(state.items).toEqual([{ id: 1, name: 'Widget', price: 100, quantity: 1 }]);
    expect(state.subTotal).toBe(100);
  });

  it('increments quantity when adding an existing item again', () => {
    let state = cartReducer(undefined, addToCart(product()));
    state = cartReducer(state, addToCart(product()));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(2);
    expect(state.subTotal).toBe(200);
  });

  it('removes an item from the cart', () => {
    let state = cartReducer(undefined, addToCart(product()));
    state = cartReducer(state, removeFromCart(1));
    expect(state.items).toHaveLength(0);
    expect(state.subTotal).toBe(0);
  });

  it('updates quantity, and removes the item when quantity hits 0', () => {
    let state = cartReducer(undefined, addToCart(product()));
    state = cartReducer(state, updateQuantity({ id: 1, quantity: 5 }));
    expect(state.items[0].quantity).toBe(5);
    expect(state.subTotal).toBe(500);

    state = cartReducer(state, updateQuantity({ id: 1, quantity: 0 }));
    expect(state.items).toHaveLength(0);
  });

  it('applies a discount percent on top of the subtotal', () => {
    let state = cartReducer(undefined, addToCart(product({ price: 200 })));
    state = cartReducer(state, applyCartConfig({ discountPercent: 10 }));
    expect(state.discountAmount).toBe(20);
  });

  it('computes tax-exclusive totals (tax added on top)', () => {
    let state = cartReducer(undefined, addToCart(product({ price: 100 })));
    state = cartReducer(state, applyCartConfig({ taxRate: 10, taxInclusive: false }));
    expect(state.taxAmount).toBeCloseTo(10);
    expect(state.grandTotal).toBeCloseTo(110);
  });

  it('computes tax-inclusive totals (tax embedded in subtotal)', () => {
    let state = cartReducer(undefined, addToCart(product({ price: 110 })));
    state = cartReducer(state, applyCartConfig({ taxRate: 10, taxInclusive: true }));
    expect(state.grandTotal).toBeCloseTo(110);
    expect(state.taxAmount).toBeCloseTo(10);
  });

  it('clearCart resets items/totals but preserves taxRate and taxInclusive', () => {
    let state = cartReducer(undefined, addToCart(product()));
    state = cartReducer(state, applyCartConfig({ taxRate: 15, taxInclusive: true }));
    state = cartReducer(state, clearCart());

    expect(state.items).toEqual([]);
    expect(state.subTotal).toBe(0);
    expect(state.grandTotal).toBe(0);
    expect(state.taxRate).toBe(15);
    expect(state.taxInclusive).toBe(true);
  });
});
