import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './protected-route';

// Control isAuthenticated per test via the mock
const mockUseAuth = vi.fn();
vi.mock('../providers/auth-provider', () => ({
  useAuth: () => mockUseAuth()
}));

const renderWithRouter = (initialPath: string) => {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/jobs" element={<div>Jobs Page</div>} />
        </Route>
        <Route path="/login" element={<div>Login Page</div>} />
      </Routes>
    </MemoryRouter>
  );
};

describe('ProtectedRoute', () => {
  it('renders the child route when the user is authenticated', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true });

    renderWithRouter('/jobs');

    expect(screen.getByText('Jobs Page')).toBeInTheDocument();
  });

  it('redirects to /login when the user is not authenticated', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false });

    renderWithRouter('/jobs');

    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.queryByText('Jobs Page')).not.toBeInTheDocument();
  });
});
