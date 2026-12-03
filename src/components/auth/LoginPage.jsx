import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useAuthForm } from '@/hooks/useAuthForm';
import { Mail, Lock, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AuthField from './AuthField';
import AuthPageShell from './AuthPageShell';

const ENABLE_DEMO_LOGIN =
  process.env.NODE_ENV !== 'production' ||
  process.env.NEXT_PUBLIC_ENABLE_DEMO_LOGIN === 'true';

function LoginPage({ onAuthSuccess, onBack, onRegisterClick, onGuestAccess }) {
  const [demoFilled, setDemoFilled] = useState(false);

  const form = useAuthForm((result) => {
    if (result.data?.user) onAuthSuccess(result.data.user);
  });
  const { setIsSignUp, setEmail, setPassword, setError } = form;

  useEffect(() => {
    setIsSignUp(false);
  }, [setIsSignUp]);

  const handleDemoLogin = () => {
    if (!ENABLE_DEMO_LOGIN) return;
    setEmail('demo@skyradar.com');
    setPassword('demopassword123');
    setIsSignUp(false);
    setError(null);
    setDemoFilled(true);
  };

  return (
    <AuthPageShell
      title="Masuk ke SkyRadar"
      subtitle="Masuk untuk menyinkronkan lokasi tersimpan dan pengaturan peta Anda."
      error={form.error}
      statusMessage={
        demoFilled && !form.error
          ? 'Kredensial akun demo telah diisi. Tekan Masuk untuk mencoba.'
          : null
      }
      onBack={onBack}
      onGuestAccess={onGuestAccess}
      switchPrompt="Belum punya akun?"
      switchActionLabel="Daftar sekarang"
      onSwitchMode={onRegisterClick}
    >
      <form onSubmit={form.handleSubmit} className="flex flex-col gap-4">
        <AuthField
          id="login-email"
          name="email"
          label="Alamat Email"
          type="email"
          autoComplete="email"
          placeholder="nama@contoh.com"
          value={form.email}
          onChange={(e) => {
            setDemoFilled(false);
            form.setEmail(e.target.value);
          }}
          icon={Mail}
          hasError={Boolean(form.error)}
        />

        <AuthField
          id="login-password"
          name="password"
          label="Kata Sandi"
          type="password"
          autoComplete="current-password"
          placeholder="Masukkan kata sandi"
          value={form.password}
          onChange={(e) => {
            setDemoFilled(false);
            form.setPassword(e.target.value);
          }}
          icon={Lock}
          hasError={Boolean(form.error)}
          rightAction={
            ENABLE_DEMO_LOGIN ? (
              <button
                type="button"
                onClick={handleDemoLogin}
                className="min-h-[44px] -my-2 px-2 -mr-2 inline-flex items-center text-sm font-medium text-[#1D4ED8] hover:text-[#1E40AF] underline-offset-4 hover:underline rounded-lg cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4]"
              >
                Isi Akun Demo
              </button>
            ) : null
          }
        />

        <Button
          type="submit"
          disabled={form.loading}
          className="w-full bg-[#2A62F4] hover:bg-[#1E50D8] text-white h-11 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer mt-1 rounded-xl transition-colors shadow-sm"
        >
          {form.loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Memproses...</span>
            </>
          ) : (
            <span>Masuk</span>
          )}
        </Button>
      </form>
    </AuthPageShell>
  );
}

LoginPage.propTypes = {
  onAuthSuccess: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  onRegisterClick: PropTypes.func.isRequired,
  onGuestAccess: PropTypes.func.isRequired,
};

export default LoginPage;
