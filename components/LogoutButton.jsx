'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export default function LogoutButton() {
  const router = useRouter();
  const [error, setError] = useState('');

  const handleLogout = async () => {
    setError('');
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Unable to sign out. Please try again.');
      router.replace('/login');
      router.refresh();
    } catch (logoutError) {
      setError(logoutError.message);
    }
  };

  return (
    <div className="flex flex-col items-end">
      <Button type="button" variant="outline" size="sm" onClick={handleLogout}>
        Sign out
      </Button>
      {error && <span className="mt-1 text-xs text-red-600">{error}</span>}
    </div>
  );
}
