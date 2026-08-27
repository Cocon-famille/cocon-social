import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { getSessionContext } from "@/lib/supabase/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { memberCount } = await getSessionContext();

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-creme">
      <Header memberCount={memberCount} />
      <main className="flex flex-1 flex-col gap-3.5 px-4 py-4">{children}</main>
      <BottomNav />
    </div>
  );
}
