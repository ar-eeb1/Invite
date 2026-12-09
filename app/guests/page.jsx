import { redirect } from 'next/navigation';
import { getAuthenticatedUser } from '@/lib/auth';
import GuestsClient from './GuestsClient';

export const instant = false;

export default async function GuestsPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect('/login');

  return <GuestsClient />;
}
