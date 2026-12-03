import { useState, useCallback } from 'react';
import { authClient } from '@/lib/auth-client';

export function useAuthForm(onSuccess) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const fn = isSignUp ? authClient.signUp.email : authClient.signIn.email;
      const payload = { email: email.trim(), password };
      if (isSignUp) payload.name = name.trim();
      const result = await fn(payload);
      if (result.error) {
        setError(result.error.message || result.error.statusText || 'Terjadi kesalahan');
        return;
      }
      if (onSuccess) onSuccess(result);
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  }, [email, password, name, isSignUp, onSuccess]);

  const reset = useCallback(() => {
    setEmail('');
    setPassword('');
    setName('');
    setError(null);
    setLoading(false);
  }, []);

  return {
    email,
    setEmail,
    password,
    setPassword,
    name,
    setName,
    isSignUp,
    setIsSignUp,
    loading,
    error,
    setError,
    handleSubmit,
    reset,
  };
}
