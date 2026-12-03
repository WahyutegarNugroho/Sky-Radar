import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { useAuthForm } from '@/hooks/useAuthForm';
import { Mail, Lock, User, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AuthField from './AuthField';
import AuthPageShell from './AuthPageShell';

function RegisterPage({ onAuthSuccess, onBack, onLoginClick, onGuestAccess }) {
  const form = useAuthForm((result) => {
    if (result.data?.user) onAuthSuccess(result.data.user);
  });
  const { setIsSignUp } = form;

  useEffect(() => {
    setIsSignUp(true);
  }, [setIsSignUp]);

  return (
    <AuthPageShell
      title="Buat Akun SkyRadar"
      subtitle="Simpan lokasi favorit dan preferensi peta Anda di semua perangkat."
      error={form.error}
      onBack={onBack}
      onGuestAccess={onGuestAccess}
      switchPrompt="Sudah punya akun?"
      switchActionLabel="Masuk di sini"
      onSwitchMode={onLoginClick}
    >
      <form onSubmit={form.handleSubmit} className="flex flex-col gap-4">
        <AuthField
          id="register-name"
          name="name"
          label="Nama Lengkap"
          type="text"
          autoComplete="name"
          placeholder="Masukkan nama lengkap"
          value={form.name}
          onChange={(e) => form.setName(e.target.value)}
          icon={User}
          hasError={Boolean(form.error)}
        />

        <AuthField
          id="register-email"
          name="email"
          label="Alamat Email"
          type="email"
          autoComplete="email"
          placeholder="nama@contoh.com"
          value={form.email}
          onChange={(e) => form.setEmail(e.target.value)}
          icon={Mail}
          hasError={Boolean(form.error)}
        />

        <AuthField
          id="register-password"
          name="password"
          label="Kata Sandi"
          type="password"
          autoComplete="new-password"
          minLength={8}
          placeholder="Minimal 8 karakter"
          helperText="Gunakan minimal 8 karakter."
          value={form.password}
          onChange={(e) => form.setPassword(e.target.value)}
          icon={Lock}
          hasError={Boolean(form.error)}
        />

        <Button
          type="submit"
          disabled={form.loading}
          className="w-full bg-[#2A62F4] hover:bg-[#1E50D8] text-white h-11 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer mt-1 rounded-xl transition-colors shadow-sm"
        >
          {form.loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Mendaftarkan...</span>
            </>
          ) : (
            <span>Daftar</span>
          )}
        </Button>
      </form>
    </AuthPageShell>
  );
}

RegisterPage.propTypes = {
  onAuthSuccess: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  onLoginClick: PropTypes.func.isRequired,
  onGuestAccess: PropTypes.func.isRequired,
};

export default RegisterPage;
