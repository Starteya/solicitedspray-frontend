import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

jest.mock('axios', () => ({
  create: jest.fn(() => ({
    interceptors: { request: { use: jest.fn() } },
    get: jest.fn(),
  })),
}));
jest.mock('./firebase', () => ({ auth: null, firebaseConfigured: false }));
jest.mock('firebase/auth', () => ({ onAuthStateChanged: jest.fn() }));

test('users can navigate to the account page', () => {
  window.history.pushState({}, '', '/');
  render(<App />);

  fireEvent.click(screen.getByRole('link', { name: 'Account' }));

  expect(screen.getByRole('heading', { name: 'Account' })).toBeInTheDocument();
  expect(screen.getByText(/sign-in is not configured yet/i)).toBeInTheDocument();
});
