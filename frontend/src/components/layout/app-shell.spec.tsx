import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AppShell } from './app-shell';

const mockLogout = vi.fn();
const mockNavigate = vi.fn();

vi.mock('../../providers/auth-provider', () => ({
  useAuth: () => ({ username: mockUsername, logout: mockLogout })
}));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return { ...actual, useNavigate: () => mockNavigate };
});

let mockUsername: string | null = 'alice';

const renderShell = (children = <div>Page content</div>) =>
  render(
    <MemoryRouter>
      <AppShell>{children}</AppShell>
    </MemoryRouter>
  );

describe('AppShell', () => {
  beforeEach(() => {
    mockUsername = 'alice';
    mockLogout.mockReset();
    mockNavigate.mockReset();
  });

  it('displays the authenticated username in the header', () => {
    renderShell();

    expect(screen.getByText('alice')).toBeInTheDocument();
  });

  it('shows "Unknown user" when username is null', () => {
    mockUsername = null;
    renderShell();

    expect(screen.getByText('Unknown user')).toBeInTheDocument();
  });

  it('renders children inside the main area', () => {
    renderShell(<p>Hello from child</p>);

    expect(screen.getByText('Hello from child')).toBeInTheDocument();
  });

  it('calls logout and navigates to /login when Logout is clicked', async () => {
    renderShell();

    await userEvent.click(screen.getByRole('button', { name: /logout/i }));

    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true });
  });
});
