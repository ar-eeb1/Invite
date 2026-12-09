import { redirect } from 'next/navigation';
import { getAuthenticatedUser } from '@/lib/auth';
import InvitationDashboard from '@/components/InvitationDashboard';

export const instant = false;

export default async function HomePage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect('/login');

  return <InvitationDashboard email={user.email} />;
}
