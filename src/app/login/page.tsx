"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/Logo";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "sending" | "sent" | "not-invited" | "rate-limited" | "error"
  >("idle");
  const [code, setCode] = useState("");
  const [codeStatus, setCodeStatus] = useState<"idle" | "checking" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    setStatus("sending");

    const { data: invited, error: checkError } = await supabase.rpc("check_invited", {
      p_email: email,
    });

    if (checkError) {
      setStatus("error");
      return;
    }

    if (!invited) {
      setStatus("not-invited");
      return;
    }

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });

    if (!error) {
      setStatus("sent");
    } else if (error.status === 429) {
      setStatus("rate-limited");
    } else {
      setStatus("error");
    }
  }

  async function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    setCodeStatus("checking");
    const supabase = createClient();

    const { error } = await supabase.auth.verifyOtp({
      email,
      token: code.trim(),
      type: "email",
    });

    if (error) {
      setCodeStatus("error");
      return;
    }

    await supabase.rpc("accept_pending_invitations");
    window.location.href = "/";
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-creme px-6 py-12">
      <div className="flex items-center gap-3">
        <Logo size={48} />
        <span className="font-titres text-4xl font-bold tracking-tight">Cocon</span>
      </div>

      <div className="w-full max-w-sm rounded-[26px] bg-ivoire p-8 flex flex-col gap-5">
        {status === "sent" ? (
          <div className="flex flex-col gap-5">
            <p className="text-lg leading-relaxed text-center">
              On t&rsquo;a envoyé un lien à <strong>{email}</strong>. Ouvre-le pour entrer dans le
              Cocon.
            </p>
            <div className="flex flex-col gap-2 pt-1 border-t border-creme">
              <p className="text-sm text-secondaire pt-4">
                Le lien ne marche pas (email bloqué, lien expiré) ? Entre plutôt le code à 6
                chiffres reçu dans le même e-mail.
              </p>
              <form onSubmit={handleVerifyCode} className="flex items-center gap-2.5">
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="123456"
                  className="h-12 flex-1 rounded-[14px] bg-creme px-4 text-lg outline-none placeholder:text-discret"
                />
                <button
                  type="submit"
                  disabled={codeStatus === "checking" || !code.trim()}
                  className="h-12 rounded-[14px] bg-terracotta text-ivoire text-lg font-bold px-5 disabled:opacity-60"
                >
                  {codeStatus === "checking" ? "…" : "Valider"}
                </button>
              </form>
              {codeStatus === "error" && (
                <p className="text-sm text-secondaire">
                  Ce code n&rsquo;est pas valide. Vérifie que tu l&rsquo;as bien recopié, ou
                  redemande un lien.
                </p>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="font-titres text-2xl font-semibold">Toute la famille, à l&rsquo;abri.</h1>
              <p className="text-secondaire text-base leading-relaxed">
                Seuls les invités entrent ici. Donne ton adresse, on t&rsquo;envoie un lien.
              </p>
            </div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ton@email.fr"
              className="h-12 rounded-[14px] bg-creme px-4 text-lg outline-none placeholder:text-discret"
            />
            <button
              type="submit"
              disabled={status === "sending"}
              className="h-12 rounded-[14px] bg-terracotta text-ivoire text-lg font-bold disabled:opacity-60"
            >
              {status === "sending" ? "Envoi…" : "Recevoir mon lien"}
            </button>
            {status === "not-invited" && (
              <p className="text-sm text-secondaire">
                Cette adresse n&rsquo;est pas encore invitée. Demande à quelqu&rsquo;un de la
                famille de t&rsquo;inviter depuis l&rsquo;onglet Famille.
              </p>
            )}
            {status === "rate-limited" && (
              <p className="text-sm text-secondaire">
                On t&rsquo;a déjà envoyé un lien il y a moins d&rsquo;une minute — vérifie ta boîte
                mail (et les spams). Si tu n&rsquo;as rien reçu, attends encore un peu avant de
                réessayer.
              </p>
            )}
            {status === "error" && (
              <p className="text-sm text-secondaire">
                Quelque chose s&rsquo;est mal passé. Réessaie dans un instant.
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
