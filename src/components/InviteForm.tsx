"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function InviteForm({ householdId, invitedBy }: { householdId: string; invitedBy: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    const supabase = createClient();

    const { error } = await supabase.from("invitations").insert({
      household_id: householdId,
      invited_by: invitedBy,
      email: email.trim(),
      invited_name: name.trim(),
    });

    if (error) {
      setStatus("error");
      return;
    }

    setName("");
    setEmail("");
    setStatus("done");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="bg-ivoire rounded-[26px] px-4.5 py-4 flex flex-col gap-3">
      <span className="text-lg font-bold">Inviter quelqu&rsquo;un de la famille</span>
      <input
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Son prénom"
        className="h-12 rounded-[14px] bg-creme px-4 text-lg outline-none placeholder:text-discret"
      />
      <input
        required
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Son adresse e-mail"
        className="h-12 rounded-[14px] bg-creme px-4 text-lg outline-none placeholder:text-discret"
      />
      <button
        type="submit"
        disabled={status === "saving"}
        className="h-12 rounded-[14px] bg-terracotta text-ivoire text-lg font-bold disabled:opacity-60"
      >
        {status === "saving" ? "Un instant…" : "Envoyer l’invitation"}
      </button>
      {status === "done" && (
        <p className="text-sm text-secondaire">
          C&rsquo;est fait. Dès qu&rsquo;iel se connecte avec cette adresse, iel rejoint le cocon.
        </p>
      )}
      {status === "error" && (
        <p className="text-sm text-secondaire">Quelque chose s&rsquo;est mal passé. Réessaie.</p>
      )}
    </form>
  );
}
