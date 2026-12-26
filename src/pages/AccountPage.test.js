import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
} from 'firebase/auth';
import AccountPage from './AccountPage';

jest.mock('../firebase', () => ({ auth: {}, firebaseConfigured: true }));
jest.mock('axios', () => ({
  create: jest.fn(() => ({
    interceptors: { request: { use: jest.fn() } },
    get: jest.fn(),
  })),
}));
jest.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: null, ready: true, refreshUser: jest.fn() }),
}));
jest.mock('firebase/auth', () => ({
  createUserWithEmailAndPassword: jest.fn(),
  sendEmailVerification: jest.fn(),
  sendPasswordResetEmail: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
});

test('creates an account and sends a verification email', async () => {
  createUserWithEmailAndPassword.mockResolvedValue({ user: { emailVerified: false } });
  sendEmailVerification.mockResolvedValue();
  render(<MemoryRouter><AccountPage /></MemoryRouter>);

  fireEvent.click(screen.getByRole('button', { name: 'Create an account' }));
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'climber@example.com' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secure-pass' } });
  fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

  expect(await screen.findByRole('status')).toHaveTextContent(/account created/i);
  expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(
    expect.any(Object),
    'climber@example.com',
    'secure-pass',
  );
  expect(sendEmailVerification).toHaveBeenCalledWith({ emailVerified: false });
});

test('sends a password reset request for the entered email', async () => {
  sendPasswordResetEmail.mockResolvedValue();
  render(<MemoryRouter><AccountPage /></MemoryRouter>);

  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'climber@example.com' } });
  fireEvent.click(screen.getByRole('button', { name: 'Forgot password?' }));

  await waitFor(() => expect(sendPasswordResetEmail).toHaveBeenCalledWith(
    expect.any(Object),
    'climber@example.com',
  ));
  expect(await screen.findByRole('status')).toHaveTextContent(/password reset link has been sent/i);
});
