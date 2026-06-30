import PortalLayout from '@/components/PortalLayout';
import UserProfile from '@/components/common/UserProfile';
import { getCurrentUser } from '@/lib/auth';
import { getProfile } from '@/lib/profile';
import { redirect } from 'next/navigation';

export default async function VictimProfilePage() {
  const user = await getCurrentUser();

  if (!user || user.role?.toLowerCase() !== 'victim') {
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