import { Logo } from "./Logo";

export function Header({ memberCount }: { memberCount: number }) {
  return (
    <header className="bg-terracotta text-ivoire px-5 pt-4 pb-4 flex flex-col gap-3">
      <div className="font-mono text-xs text-ivoire/80">Privé · {memberCount} membres</div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Logo size={30} />
          <span className="font-titres text-2xl font-bold tracking-tight">Cocon</span>
        </div>
        <button
          type="button"
          aria-label="Notifications"
          className="relative w-9 h-9 rounded-full bg-ivoire/[0.18] flex items-center justify-center"
        >
          <span
            className="block w-3.5 h-3.5 rounded-t-full border-[2.5px] border-ivoire"
            style={{ borderBottom: "none" }}
          />
          <span className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-miel border-2 border-terracotta box-border" />
        </button>
      </div>
    </header>
  );
}
