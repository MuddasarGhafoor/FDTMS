import PortalLayout from '@/components/PortalLayout';
import UserProfile from '@/components/common/UserProfile';
import { getCurrentUser } from '@/lib/auth';
import { getProfile } from '@/lib/profile';
import { redirect } from 'next/navigation';

export default async function ProviderProfilePage() {
  const user = await getCurrentUser();

  if (!user || user.role?.toLowerCase() !== 'provider') {
    redirect('/login');
  }

  const profile = await getProfile();

  if (!profile) {
    redirect('/login');
  }

  return (
    <PortalLayout>
      <UserProfile profile={profile} />
    </PortalLayout>
  );
}