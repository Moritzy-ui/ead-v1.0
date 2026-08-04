import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from './ProtectedRoute';

const authState = vi.hoisted(() => ({
  user: null as { id: string; email: string } | null,
  loading: false,
}));

vi.mock('./AuthContext', () => ({
  useAuth: () => authState,
}));

function renderProtectedRoute() {
  return render(
    <MemoryRouter initialEntries={['/account']}>
      <Routes>
        <Route path="/auth" element={<h1>Authentication</h1>} />
        <Route
          path="/account"
          element={(
            <ProtectedRoute>
              <h1>Private account</h1>
            </ProtectedRoute>
          )}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    authState.user = null;
    authState.loading = false;
  });

  it('redirects a guest to authentication', () => {
    renderProtectedRoute();
    expect(screen.getByRole('heading', { name: 'Authentication' })).toBeVisible();
  });

  it('renders protected content for an authenticated user', () => {
    authState.user = { id: 'user-1', email: 'chef@example.com' };
    renderProtectedRoute();
    expect(screen.getByRole('heading', { name: 'Private account' })).toBeVisible();
  });

  it('shows a loading state while the session is being restored', () => {
    authState.loading = true;
    const { container } = renderProtectedRoute();
    expect(container.querySelector('.animate-spin')).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });
});

