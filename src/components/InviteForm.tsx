"use client";

import { useActionState, useEffect, useRef } from "react";
import { inviteFamilyMember, type InviteState } from "@/app/(app)/famille/actions";

const initialState: InviteState = {};

export function InviteForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(inviteFamilyMember, initialState);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state.success]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="bg-ivoire rounded-[26px] px-4.5 py-4 flex flex-col gap-3"
    >
      <span className="text-lg font-bold">Inviter quelqu&rsquo;un de la famille</span>
      <input
        name="name"
        required
        placeholder="Son prénom"
        className="h-12 rounded-[14px] bg-creme px-4 text-lg outline-none placeholder:text-discret"
      />
      <input
        name="email"
        required
        type="email"
        placeholder="Son adresse e-mail"
        className="h-12 rounded-[14px] bg-creme px-4 text-lg outline-none placeholder:text-discret"
      />
      <button
        type="submit"
        disabled={pending}
        className="h-12 rounded-[14px] bg-terracotta text-ivoire text-lg font-bold disabled:opacity-60"
      >
        {pending ? "Un instant…" : "Envoyer l’invitation"}
      </button>
      {state.success && (
        <p className="text-sm text-secondaire">
          C&rsquo;est envoyé. Dès qu&rsquo;iel se connecte avec cette adresse, iel rejoint le
          cocon.
        </p>
      )}
      {state.error && <p className="text-sm text-secondaire">{state.error}</p>}
    </form>
  );
}
