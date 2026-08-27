import { Avatar } from "@/components/Avatar";
import { InviteForm } from "@/components/InviteForm";
import { PendingInvitations } from "@/components/PendingInvitations";
import { SignOutButton } from "@/components/SignOutButton";
import { getSessionContext } from "@/lib/supabase/session";
import type { Member } from "@/lib/types";

export default async function FamillePage() {
  const { supabase, householdId } = await getSessionContext();

  const { data: memberRows } = await supabase
    .from("household_members")
    .select("profiles(id, full_name, initials, avatar_color)")
    .eq("household_id", householdId);

  const { data: invitationRows } = await supabase
    .from("invitations")
    .select("id, email, invited_name")
    .eq("household_id", householdId)
    .is("accepted_at", null)
    .order("created_at", { ascending: false });

  const pendingInvitations = (invitationRows ?? []).map((row) => ({
    id: row.id,
    email: row.email,
    invitedName: row.invited_name,
  }));

  const members: Member[] = (memberRows ?? []).map((row) => {
    const p = row.profiles as unknown as {
      id: string;
      full_name: string;
      initials: string;
      avatar_color: string;
    };
    return {
      id: p.id,
      name: p.full_name,
      initials: p.initials,
      avatarColor: p.avatar_color === "sauge" ? "sauge" : "terracotta",
    };
  });

  return (
    <div className="flex flex-col gap-3.5">
      <div className="bg-ivoire rounded-[26px] px-4.5 py-4 flex flex-col gap-3.5">
        {members.map((member) => (
          <div key={member.id} className="flex items-center gap-3">
            <Avatar member={member} />
            <span className="text-lg font-bold">{member.name}</span>
          </div>
        ))}
      </div>
      <InviteForm />
      <PendingInvitations invitations={pendingInvitations} />
      <SignOutButton />
    </div>
  );
}
