import { Logo } from "@/components/Logo";

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ confirmation_url?: string }>;
}) {
  const { confirmation_url: confirmationUrl } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-creme px-6 py-12">
      <div className="flex items-center gap-3">
        <Logo size={48} />
        <span className="font-titres text-4xl font-bold tracking-tight">Cocon</span>
      </div>

      <div className="w-full max-w-sm rounded-[26px] bg-ivoire p-8 flex flex-col gap-5 text-center">
        {confirmationUrl ? (
          <>
            <p className="text-lg leading-relaxed">
              Ton lien est prêt. Clique ci-dessous pour entrer dans le Cocon.
            </p>
            <a
              href={confirmationUrl}
              className="h-12 rounded-[14px] bg-terracotta text-ivoire text-lg font-bold flex items-center justify-center"
            >
              Entrer dans Cocon
            </a>
          </>
        ) : (
          <p className="text-lg leading-relaxed">
            Ce lien est incomplet. Redemande un lien de connexion depuis la page d&rsquo;accueil.
          </p>
        )}
      </div>
    </div>
  );
}
