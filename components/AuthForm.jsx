'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [setupKey, setSetupKey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, setupKey }),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to continue. Please try again.');
      }

      router.replace('/');
      router.refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf8f5] px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-amber-200 bg-white p-7 shadow-lg sm:p-9">
        <div className="mb-7 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#8b263e]">
            Invitation Cards
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-neutral-900">
            {isRegister ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            {isRegister
              ? 'Create and manage your invitations privately.'
              : 'Sign in to manage your invitations and guest lists.'}
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {isRegister && (
            <div className="space-y-2">
              <Label htmlFor="setupKey">Initial setup key</Label>
              <Input
                id="setupKey"
                name="setupKey"
                type="password"
                autoComplete="off"
                value={setupKey}
                onChange={(event) => setSetupKey(event.target.value)}
                placeholder="Required only for the first account"
              />
              <p className="text-xs text-neutral-500">
                The first account uses this key to claim existing invitations. Later signups can leave it blank.
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              required
              minLength={isRegister ? 12 : undefined}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {isRegister && (
              <p className="text-xs text-neutral-500">
                Use at least 12 characters.
              </p>
            )}
          </div>

          <Button type="submit" className="w-full bg-[#8b263e] text-white hover:bg-[#721f32]" disabled={loading}>
            {loading ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-600">
          {isRegister ? 'Already have an account?' : 'Need an account?'}{' '}
          <Link
            href={isRegister ? '/login' : '/register'}
            className="font-semibold text-[#8b263e] underline underline-offset-4"
          >
            {isRegister ? 'Sign in' : 'Create one'}
          </Link>
        </p>
      </section>
    </main>
  );
}
