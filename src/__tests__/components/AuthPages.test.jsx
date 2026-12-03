import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import LoginPage from '@/components/auth/LoginPage';
import RegisterPage from '@/components/auth/RegisterPage';
import AuthModal from '@/components/auth/AuthModal';

const mockSignIn = vi.fn();
const mockSignUp = vi.fn();
const mockGetSession = vi.fn();
const mockSignOut = vi.fn();

vi.mock('@/components/ui/button', () => ({
  Button: ({ children, asChild: _asChild, variant: _variant, size: _size, ...props }) => (
    <button {...props}>{children}</button>
  ),
}));

vi.mock('@/lib/auth-client', () => ({
  authClient: {
    signIn: { email: (...args) => mockSignIn(...args) },
    signUp: { email: (...args) => mockSignUp(...args) },
    getSession: (...args) => mockGetSession(...args),
    signOut: (...args) => mockSignOut(...args),
  },
}));

describe('Auth pages & modal UI/UX', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSession.mockResolvedValue({ data: null });
  });

  afterEach(() => {
    cleanup();
  });

  it('renders accessible LoginPage, demo credential fill, and password visibility toggle', () => {
    const handlers = {
      onAuthSuccess: vi.fn(),
      onBack: vi.fn(),
      onRegisterClick: vi.fn(),
      onGuestAccess: vi.fn(),
    };

    render(<LoginPage {...handlers} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Masuk ke SkyRadar' })).toBeInTheDocument();

    const emailLabel = screen.getByText('Alamat Email');
    expect(emailLabel).not.toHaveClass('dark:text-neutral-100');

    const emailInput = screen.getByLabelText('Alamat Email');
    const passwordInput = screen.getByLabelText('Kata Sandi');
    expect(emailInput).toHaveAttribute('autocomplete', 'email');
    expect(passwordInput).toHaveAttribute('autocomplete', 'current-password');
    expect(passwordInput).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: 'Tampilkan kata sandi' }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    fireEvent.click(screen.getByRole('button', { name: 'Isi Akun Demo' }));
    expect(emailInput).toHaveValue('demo@skyradar.com');
    expect(passwordInput).toHaveValue('demopassword123');
    expect(screen.getByRole('status')).toHaveTextContent('Kredensial akun demo telah diisi');

    fireEvent.click(screen.getByRole('button', { name: 'Buka Peta Tanpa Login' }));
    expect(handlers.onGuestAccess).toHaveBeenCalledTimes(1);
  });

  it('displays localized alert and sets aria-invalid when login fails', async () => {
    mockSignIn.mockResolvedValue({
      data: null,
      error: { message: 'Invalid email or password' },
    });

    render(
      <LoginPage
        onAuthSuccess={vi.fn()}
        onBack={vi.fn()}
        onRegisterClick={vi.fn()}
        onGuestAccess={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText('Alamat Email'), {
      target: { value: '  user@example.com  ' },
    });
    fireEvent.change(screen.getByLabelText('Kata Sandi'), {
      target: { value: 'salah123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Masuk' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Email atau kata sandi tidak sesuai.');
    });
    expect(mockSignIn).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'salah123',
    });
    expect(screen.getByLabelText('Alamat Email')).toHaveAttribute('aria-invalid', 'true');
  });

  it('renders RegisterPage with h1, minLength 8 password hint, and trims inputs on submit', async () => {
    const onAuthSuccess = vi.fn();
    mockSignUp.mockResolvedValue({
      data: { user: { id: 'u1', name: 'Budi' } },
      error: null,
    });

    render(
      <RegisterPage
        onAuthSuccess={onAuthSuccess}
        onBack={vi.fn()}
        onLoginClick={vi.fn()}
        onGuestAccess={vi.fn()}
      />
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Buat Akun SkyRadar' })).toBeInTheDocument();
    const passwordInput = screen.getByLabelText('Kata Sandi');
    expect(passwordInput).toHaveAttribute('minlength', '8');
    expect(passwordInput).toHaveAttribute('autocomplete', 'new-password');

    fireEvent.change(screen.getByLabelText('Nama Lengkap'), {
      target: { value: '  Budi Santoso  ' },
    });
    fireEvent.change(screen.getByLabelText('Alamat Email'), {
      target: { value: '  budi@skyradar.id ' },
    });
    fireEvent.change(passwordInput, {
      target: { value: 'rahasia123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Daftar' }));

    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalledWith({
        name: 'Budi Santoso',
        email: 'budi@skyradar.id',
        password: 'rahasia123',
      });
    });
    expect(onAuthSuccess).toHaveBeenCalledWith({ id: 'u1', name: 'Budi' });
  });

  it('renders accessible tabs in AuthModal and aria-label on logout button when signed in', async () => {
    const onAuthSuccess = vi.fn();

    render(<AuthModal onAuthSuccess={onAuthSuccess} />);
    fireEvent.click(screen.getByRole('button', { name: 'Masuk' }));

    expect(screen.getByRole('tab', { name: 'Masuk' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(screen.getByRole('tab', { name: 'Daftar Baru' }));
    expect(screen.getByRole('tab', { name: 'Daftar Baru' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByLabelText('Nama Lengkap')).toBeInTheDocument();

    cleanup();
    mockGetSession.mockResolvedValue({ data: { user: { id: 'u2', name: 'Rina' } } });
    render(<AuthModal onAuthSuccess={onAuthSuccess} />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Keluar dari akun' })).toBeInTheDocument();
    });
  });
});
