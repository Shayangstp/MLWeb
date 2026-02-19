import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../providers/auth-provider';
import { Button } from '../ui/button';

/** Shared authenticated page shell with profile and logout control. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const { username, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div>
            <p className="text-sm text-slate-500">Signed in as</p>
            <p className="font-semibold text-slate-900">{username ?? 'Unknown user'}</p>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              logout();
              navigate('/login', { replace: true });
            }}
          >
            Logout
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
