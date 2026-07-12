import authReducer, { loginSuccess, logout } from '../authSlice';

describe('authSlice', () => {
  it('starts logged out with no username', () => {
    const state = authReducer(undefined, { type: '@@INIT' });
    expect(state).toEqual({ isLoggedIn: false, username: null });
  });

  it('loginSuccess logs the user in and stores the username', () => {
    const state = authReducer(undefined, loginSuccess('admin'));
    expect(state).toEqual({ isLoggedIn: true, username: 'admin' });
  });

  it('logout resets back to the initial state', () => {
    let state = authReducer(undefined, loginSuccess('admin'));
    state = authReducer(state, logout());
    expect(state).toEqual({ isLoggedIn: false, username: null });
  });
});
