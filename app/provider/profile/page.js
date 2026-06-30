// app/provider/profile/page.js
import PortalLayout from '@/components/PortalLayout';
import UserProfile from '@/components/common/UserProfile';
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

export default async function ProviderProfilePage() {
  const user = await getCurrentUser();

  if (!user || user.role?.toLowerCase() !== 'provider') {
    redirect('/login');
  }

  const sessionCookie = cookies().get('session')?.value || '';

  const baseUrl =
    process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'http://localhost:3000';

  const res = await fetch(`${baseUrl}/api/profile`, {
    cache: 'no-store',
    headers: {
      Cookie: `session=${sessionCookie}`,
    },
  });

  if (!res.ok) {
    redirect('/login');
  }

  const profile = await res.json();

  if (!profile?.person) {
    redirect('/login');
  }

  return (
    <PortalLayout>
      <UserProfile profile={profile} />
    </PortalLayout>
  );
}