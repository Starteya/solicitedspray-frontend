import React, { useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { Link } from 'react-router';
import { auth, firebaseConfigured } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { fetchCurrentAccount } from '../api/api';
import styles from './AccountPage.module.css';

function getErrorMessage(error) {
  return error.response?.data?.message || error.message || 'Something went wrong.';
}

function AccountPage() {
  const { user, ready, refreshUser } = useAuth();
  const [mode, setMode] = useState('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [apiAccount, setApiAccount] = useState(null);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    let active = true;

    if (!user) {
      setApiAccount(null);
      setApiError('');
      return () => {
        active = false;
      };
    }

    fetchCurrentAccount()
      .then(({ data }) => {
        if (active) setApiAccount(data);
      })
      .catch((requestError) => {
        if (active) setApiError(getErrorMessage(requestError));
      });

    return () => {
      active = false;
    };
  }, [user]);

  const clearFeedback = () => {
    setMessage('');
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    clearFeedback();
    setSubmitting(true);

    try {
      if (mode === 'sign-up') {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        await sendEmailVerification(credential.user);
        setMessage('Account created. Check your email for a verification link.');
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (authError) {
      setError(getErrorMessage(authError));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    clearFeedback();
    if (!email) {
      setError('Enter your email address first.');
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      setMessage('If an account exists for that email, a password reset link has been sent.');
    } catch (authError) {
      setError(getErrorMessage(authError));
    }
  };

  const handleResendVerification = async () => {
    clearFeedback();
    try {
      await sendEmailVerification(user);
      setMessage('Verification email sent.');
    } catch (authError) {
      setError(getErrorMessage(authError));
    }
  };

  const handleRefreshVerification = async () => {
    clearFeedback();
    try {
      await refreshUser();
      setMessage('Account status refreshed.');
    } catch (authError) {
      setError(getErrorMessage(authError));
    }
  };

  const handleSignOut = async () => {
    clearFeedback();
    try {
      await signOut(auth);
    } catch (authError) {
      setError(getErrorMessage(authError));
    }
  };

  if (!firebaseConfigured) {
    return (
      <section className={styles.accountPage}>
        <nav><Link to="/">Home</Link></nav>
        <h1>Account</h1>
        <p>Sign-in is not configured yet. Please try again later.</p>
      </section>
    );
  }

  if (!ready) {
    return <section className={styles.accountPage}><p>Loading account…</p></section>;
  }

  return (
    <section className={styles.accountPage}>
      <nav><Link to="/">Home</Link></nav>
      <h1>Account</h1>
      {message && <p className={styles.message} role="status">{message}</p>}
      {error && <p className={styles.error} role="alert">{error}</p>}

      {user ? (
        <div className={styles.accountDetails}>
          <p>Signed in as <strong>{user.email}</strong></p>
          <p>Email verification: <strong>{user.emailVerified ? 'Verified' : 'Not verified'}</strong></p>
          {!user.emailVerified && (
            <div className={styles.actions}>
              <button type="button" onClick={handleResendVerification}>Resend verification email</button>
              <button type="button" onClick={handleRefreshVerification}>Refresh verification status</button>
            </div>
          )}
          <button type="button" onClick={handleSignOut}>Sign out</button>
          <h2>Account API</h2>
          {apiError && <p className={styles.error} role="alert">Could not load account details: {apiError}</p>}
          {apiAccount !== null && <pre>{JSON.stringify(apiAccount, null, 2)}</pre>}
        </div>
      ) : (
        <div className={styles.formContainer}>
          <h2>{mode === 'sign-up' ? 'Create an account' : 'Sign in'}</h2>
          <form onSubmit={handleSubmit}>
            <label htmlFor="account-email">Email</label>
            <input
              id="account-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <label htmlFor="account-password">Password</label>
            <input
              id="account-password"
              type="password"
              autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength="6"
              required
            />
            <button type="submit" disabled={submitting}>
              {submitting ? 'Please wait…' : mode === 'sign-up' ? 'Create account' : 'Sign in'}
            </button>
          </form>
          {mode === 'sign-in' && (
            <button className={styles.textButton} type="button" onClick={handlePasswordReset}>
              Forgot password?
            </button>
          )}
          <p>
            {mode === 'sign-up' ? 'Already have an account?' : 'New here?'}{' '}
            <button
              className={styles.textButton}
              type="button"
              onClick={() => {
                clearFeedback();
                setMode(mode === 'sign-up' ? 'sign-in' : 'sign-up');
              }}
            >
              {mode === 'sign-up' ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </div>
      )}
    </section>
  );
}

export default AccountPage;
