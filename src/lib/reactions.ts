export function reactionSummary(names: string[]): string | null {
  if (names.length === 0) return null;
  if (names.length <= 2) return names.join(" et ");
  const [first, second] = names;
  const rest = names.length - 2;
  return `${first}, ${second} et ${rest} autre${rest > 1 ? "s" : ""}`;
}
