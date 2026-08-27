export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="bg-ivoire rounded-[26px] px-6 py-10 flex flex-col items-center text-center gap-2">
      <h2 className="font-titres text-xl font-semibold">{title}</h2>
      <p className="text-secondaire text-lg leading-relaxed max-w-sm">{body}</p>
    </div>
  );
}
