jest.mock('axios', () => {
  const client = {
    interceptors: { request: { use: jest.fn() } },
    get: jest.fn(),
  };
  return { create: jest.fn(() => client) };
});
jest.mock('../firebase', () => ({
  auth: { currentUser: { getIdToken: jest.fn().mockResolvedValue('firebase-id-token') } },
}));

import { auth } from '../firebase';
import { addFirebaseAuthHeader } from './api';

test('adds the signed-in Firebase ID token to an API request', async () => {
  auth.currentUser.getIdToken.mockResolvedValue('firebase-id-token');
  const requestConfig = await addFirebaseAuthHeader({ headers: {} });

  expect(requestConfig.headers.Authorization).toBe('Bearer firebase-id-token');
  expect(auth.currentUser.getIdToken).toHaveBeenCalledTimes(1);
});
