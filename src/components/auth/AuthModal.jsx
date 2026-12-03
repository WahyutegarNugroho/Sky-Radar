import { useState, useCallback, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { authClient } from '@/lib/auth-client';
import { useAuthForm } from '@/hooks/useAuthForm';
import { getAuthError } from '@/lib/errors';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { LogIn, LogOut, User, Loader2, Mail, Lock, ShieldAlert } from 'lucide-react';
import AuthField from './AuthField';

function AuthModal({ onAuthSuccess }) {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const resetRef = useRef(null);

  const form = useAuthForm(useCallback((result) => {
    if (result.data?.user) {
      setUser(result.data.user);
      onAuthSuccess(result.data.user);
      setIsOpen(false);
      resetRef.current?.();
    }
  }, [onAuthSuccess]));

  useEffect(() => {
    resetRef.current = form.reset;
  }, [form.reset]);

  useEffect(() => {
    async function checkSession() {
      const session = await authClient.getSession();
      if (session?.data?.user) {
        setUser(session.data.user);
        onAuthSuccess(session.data.user);
      }
    }
    checkSession();
  }, [onAuthSuccess]);

  const handleLogout = async () => {
    setLogoutLoading(true);
    try {
      await authClient.signOut();
      setUser(null);
      onAuthSuccess(null);
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setLogoutLoading(false);
    }
  };

  if (user) {
    return (
      <div className="flex items-center gap-2 bg-white border border-slate-200 dark:bg-neutral-900 dark:border-neutral-800 rounded-xl shadow-sm pointer-events-auto overflow-hidden transition-colors duration-300">
        <div className="flex items-center gap-2 pl-3 pr-1">
          <div className="w-7 h-7 bg-accent-brand/10 border border-accent-brand/20 flex items-center justify-center text-accent-brand rounded-lg">
            <User className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
          <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200 line-clamp-1 max-w-[100px]">
            {user.name}
          </span>
        </div>
        <Button
          type="button"
          onClick={handleLogout}
          disabled={logoutLoading}
          aria-label="Keluar dari akun"
          title="Keluar dari akun"
          size="sm"
          variant="ghost"
          className="min-h-[44px] min-w-[44px] px-2.5 text-slate-600 dark:text-neutral-300 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 shrink-0 rounded-none rounded-r-xl"
        >
          {logoutLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="w-4 h-4" aria-hidden="true" />
          )}
        </Button>
      </div>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); form.reset(); }}>
      <DialogTrigger asChild>
        <Button
          type="button"
          onClick={() => setIsOpen(true)}
          size="sm"
          className="bg-[#2A62F4] hover:bg-[#1E50D8] text-white h-11 px-4 font-semibold text-xs pointer-events-auto rounded-xl shadow-sm"
        >
          <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Masuk</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm p-6 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 text-[#0B1424] dark:text-neutral-100 transition-colors duration-300">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-[#0B1424] dark:text-neutral-100">
            {form.isSignUp ? 'Buat Akun SkyRadar' : 'Masuk ke SkyRadar'}
          </DialogTitle>
        </DialogHeader>

        <div
          role="tablist"
          aria-label="Mode autentikasi"
          className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 w-full rounded-xl transition-colors duration-300"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!form.isSignUp}
            onClick={() => { form.setIsSignUp(false); form.reset(); }}
            className={`min-h-[44px] px-3 text-sm font-semibold transition-colors rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4] ${
              !form.isSignUp
                ? 'bg-white dark:bg-neutral-800 text-[#0B1424] dark:text-neutral-100 border border-slate-200 dark:border-neutral-700 shadow-sm'
                : 'text-slate-600 dark:text-neutral-300 hover:text-[#0B1424] dark:hover:text-white'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={form.isSignUp}
            onClick={() => { form.setIsSignUp(true); form.reset(); }}
            className={`min-h-[44px] px-3 text-sm font-semibold transition-colors rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4] ${
              form.isSignUp
                ? 'bg-white dark:bg-neutral-800 text-[#0B1424] dark:text-neutral-100 border border-slate-200 dark:border-neutral-700 shadow-sm'
                : 'text-slate-600 dark:text-neutral-300 hover:text-[#0B1424] dark:hover:text-white'
            }`}
          >
            Daftar Baru
          </button>
        </div>

        {form.error && (
          <div
            role="alert"
            aria-live="polite"
            className="flex items-start gap-2.5 p-3 bg-red-50 dark:bg-red-950/30 border border-red-300 dark:border-red-900/50 text-red-900 dark:text-red-300 text-sm rounded-xl"
          >
            <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{getAuthError(form.error)}</span>
          </div>
        )}

        <form onSubmit={form.handleSubmit} className="flex flex-col gap-3.5">
          {form.isSignUp && (
            <AuthField
              id="modal-name"
              name="name"
              label="Nama Lengkap"
              type="text"
              autoComplete="name"
              placeholder="Masukkan nama lengkap"
              value={form.name}
              onChange={(e) => form.setName(e.target.value)}
              icon={User}
              hasError={Boolean(form.error)}
              theme="auto"
            />
          )}

          <AuthField
            id="modal-email"
            name="email"
            label="Alamat Email"
            type="email"
            autoComplete="email"
            placeholder="nama@contoh.com"
            value={form.email}
            onChange={(e) => form.setEmail(e.target.value)}
            icon={Mail}
            hasError={Boolean(form.error)}
            theme="auto"
          />

          <AuthField
            id="modal-password"
            name="password"
            label="Kata Sandi"
            type="password"
            autoComplete={form.isSignUp ? 'new-password' : 'current-password'}
            minLength={form.isSignUp ? 8 : undefined}
            placeholder={form.isSignUp ? 'Minimal 8 karakter' : 'Masukkan kata sandi'}
            helperText={form.isSignUp ? 'Gunakan minimal 8 karakter.' : null}
            value={form.password}
            onChange={(e) => form.setPassword(e.target.value)}
            icon={Lock}
            hasError={Boolean(form.error)}
            theme="auto"
          />

          <Button
            type="submit"
            disabled={form.loading}
            className="w-full bg-[#2A62F4] hover:bg-[#1E50D8] text-white h-11 font-semibold text-sm mt-1 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            {form.loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Memproses...</span>
              </>
            ) : (
              <span>{form.isSignUp ? 'Daftar' : 'Masuk'}</span>
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

AuthModal.propTypes = {
  onAuthSuccess: PropTypes.func.isRequired,
};

export default AuthModal;
