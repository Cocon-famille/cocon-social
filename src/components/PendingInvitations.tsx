"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cancelInvitation, resendInvitation } from "@/app/(app)/famille/actions";

type PendingInvitation = { id: string; email: string; invitedName: string };

function ResendButton({ invitationId }: { invitationId: string }) {
  const [pending, startTransition] = useTransition();
  const [sent, setSent] = useState(false);

  function handleClick() {
    startTransition(async () => {
      const result = await resendInvitation(invitationId);
      if (!result.error) {
        setSent(true);
        setTimeout(() => setSent(false), 3000);
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className="text-sm font-bold text-terracotta disabled:opacity-60"
    >
      {pending ? "Envoi…" : sent ? "Envoyé" : "Renvoyer"}
    </button>
  );
}

export function PendingInvitations({ invitations }: { invitations: PendingInvitation[] }) {
  const router = useRouter();
  const [items, setItems] = useState(invitations);
  const [pending, startTransition] = useTransition();

  function handleCancel(invitationId: string) {
    if (!window.confirm("Annuler cette invitation ?")) return;
    setItems((prev) => prev.filter((inv) => inv.id !== invitationId));
    startTransition(async () => {
      await cancelInvitation(invitationId);
      router.refresh();
    });
  }

  if (items.length === 0) return null;

  return (
    <div className="bg-ivoire rounded-[26px] px-4.5 py-4 flex flex-col gap-3.5">
      <span className="text-lg font-bold">En attente</span>
      {items.map((inv) => (
        <div key={inv.id} className="flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-base font-bold">{inv.invitedName}</span>
            <span className="text-sm text-discret">{inv.email}</span>
          </div>
          <div className="flex items-center gap-4">
            <ResendButton invitationId={inv.id} />
            <button
              type="button"
              onClick={() => handleCancel(inv.id)}
              disabled={pending}
              className="text-sm text-discret disabled:opacity-60"
            >
              Annuler
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
