import { ProfilePanel } from "@/components/settings/settings-panels";
import { requireSession } from "@/lib/auth/session";
export default async function ProfilePage() {
  const session = await requireSession("/settings/profile");
  return (
    <main className="p-6">
      <ProfilePanel name={session.user.name} />
    </main>
  );
}
