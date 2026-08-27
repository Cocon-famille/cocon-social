"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/Logo";

export default function OnboardingPage() {
  const router = useRouter();
  const [householdName, setHouseholdName] = useState("");
  const [fullName, setFullName] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    const supabase = createClient();

    const { error } = await supabase.rpc("create_household", {
      p_name: householdName,
      p_full_name: fullName,
    });

    if (error) {
      setStatus("error");
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-creme px-6 py-12">
      <div className="flex items-center gap-3">
        <Logo size={48} />
        <span className="font-titres text-4xl font-bold tracking-tight">Cocon</span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-[26px] bg-ivoire p-8 flex flex-col gap-4"
      >
        <div className="flex flex-col gap-1">
          <h1 className="font-titres text-2xl font-semibold">Bienvenue. Ici, on est encore 0.</h1>
          <p className="text-secondaire text-base leading-relaxed">
            Donne un nom à ta famille et le tien — tu pourras inviter les autres juste après.
          </p>
        </div>
        <input
          required
          value={householdName}
          onChange={(e) => setHouseholdName(e.target.value)}
          placeholder="Nom de la famille (ex. Famille Martin)"
          className="h-12 rounded-[14px] bg-creme px-4 text-lg outline-none placeholder:text-discret"
        />
        <input
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Ton prénom"
          className="h-12 rounded-[14px] bg-creme px-4 text-lg outline-none placeholder:text-discret"
        />
        <button
          type="submit"
          disabled={status === "saving"}
          className="h-12 rounded-[14px] bg-terracotta text-ivoire text-lg font-bold disabled:opacity-60"
        >
          {status === "saving" ? "Un instant…" : "Créer le cocon"}
        </button>
        {status === "error" && (
          <p className="text-sm text-secondaire">
            Quelque chose s&rsquo;est mal passé. Réessaie dans un instant.
          </p>
        )}
      </form>
    </div>
  );
}
