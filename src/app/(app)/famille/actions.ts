"use server";

import { headers } from "next/headers";
import { getSessionContext } from "@/lib/supabase/session";
import { sendInvitationEmail } from "@/lib/brevo";

export type InviteState = { error?: string; success?: boolean };

export async function inviteFamilyMember(
  _prevState: InviteState,
  formData: FormData,
): Promise<InviteState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();

  if (!name || !email) {
    return { error: "Merci de renseigner un prénom et une adresse." };
  }

  const { supabase, householdId, householdName, profile } = await getSessionContext();

  const { error } = await supabase.from("invitations").insert({
    household_id: householdId,
    invited_by: profile.id,
    email,
    invited_name: name,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "Cette personne est déjà invitée — elle peut se connecter directement." };
    }
    return { error: "Quelque chose s’est mal passé. Réessaie." };
  }

  const host = (await headers()).get("host") ?? "";
  const protocol = host.startsWith("localhost") ? "http" : "https";

  await sendInvitationEmail({
    to: email,
    invitedName: name,
    inviterName: profile.name,
    householdName,
    loginUrl: `${protocol}://${host}/login`,
  });

  return { success: true };
}

export async function resendInvitation(invitationId: string): Promise<InviteState> {
  const { supabase, householdName, profile } = await getSessionContext();

  const { data: invitation, error } = await supabase
    .from("invitations")
    .select("email, invited_name")
    .eq("id", invitationId)
    .is("accepted_at", null)
    .single();

  if (error || !invitation) {
    return { error: "Invitation introuvable." };
  }

  const host = (await headers()).get("host") ?? "";
  const protocol = host.startsWith("localhost") ? "http" : "https";

  await sendInvitationEmail({
    to: invitation.email,
    invitedName: invitation.invited_name,
    inviterName: profile.name,
    householdName,
    loginUrl: `${protocol}://${host}/login`,
  });

  return { success: true };
}

export async function cancelInvitation(invitationId: string): Promise<InviteState> {
  const { supabase } = await getSessionContext();

  const { error } = await supabase.from("invitations").delete().eq("id", invitationId);

  if (error) {
    return { error: "Quelque chose s’est mal passé. Réessaie." };
  }

  return { success: true };
}
