import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./server";
import type { Member } from "@/lib/types";

export const getSessionContext = cache(async () => {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profileRow } = await supabase
    .from("profiles")
    .select("id, full_name, initials, avatar_color")
    .eq("id", user.id)
    .maybeSingle();

  if (!profileRow) redirect("/onboarding");

  const { data: membership } = await supabase
    .from("household_members")
    .select("household_id, households(name)")
    .eq("profile_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership) redirect("/onboarding");

  const { count } = await supabase
    .from("household_members")
    .select("*", { count: "exact", head: true })
    .eq("household_id", membership.household_id);

  const profile: Member = {
    id: profileRow.id,
    name: profileRow.full_name,
    initials: profileRow.initials,
    avatarColor: profileRow.avatar_color === "sauge" ? "sauge" : "terracotta",
  };

  return {
    supabase,
    userId: user.id,
    profile,
    householdId: membership.household_id as string,
    householdName: (membership.households as { name: string } | null)?.name ?? "",
    memberCount: count ?? 1,
  };
});
