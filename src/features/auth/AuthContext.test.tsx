import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthProvider, useAuth } from './AuthContext';

function AuthProbe() {
  const { user, isDemoMode, continueAsDemo, signIn, signOut } = useAuth();

  return (
    <div>
      <output aria-label="session">{user ? `${user.displayName}:${user.email}` : 'guest'}</output>
      <output aria-label="mode">{isDemoMode ? 'demo' : 'supabase'}</output>
      <button type="button" onClick={continueAsDemo}>continue</button>
      <button type="button" onClick={() => void signIn('chef@example.com', 'password')}>
        sign in
      </button>
      <button type="button" onClick={() => void signOut()}>sign out</button>
    </div>
  );
}

describe('AuthProvider demo mode', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts as a guest and creates a demo session', async () => {
    const user = userEvent.setup();
    render(<AuthProvider><AuthProbe /></AuthProvider>);

    expect(screen.getByLabelText('session')).toHaveTextContent('guest');
    expect(screen.getByLabelText('mode')).toHaveTextContent('demo');

    await user.click(screen.getByRole('button', { name: 'continue' }));
    expect(screen.getByLabelText('session')).toHaveTextContent('Demo Chef:demo@forkful.local');
  });

  it('signs in and signs out through the local adapter', async () => {
    const user = userEvent.setup();
    render(<AuthProvider><AuthProbe /></AuthProvider>);

    await user.click(screen.getByRole('button', { name: 'sign in' }));
    expect(screen.getByLabelText('session')).toHaveTextContent('Demo Chef:chef@example.com');

    await user.click(screen.getByRole('button', { name: 'sign out' }));
    expect(screen.getByLabelText('session')).toHaveTextContent('guest');
  });
});

