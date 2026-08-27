import type { Member } from "@/lib/types";

const sizes = {
  sm: "w-8 h-8 text-sm",
  md: "w-[42px] h-[42px] text-base",
} as const;

export function Avatar({ member, size = "md" }: { member: Member; size?: keyof typeof sizes }) {
  const bg = member.avatarColor === "terracotta" ? "bg-terracotta text-ivoire" : "bg-sauge text-creme";
  return (
    <div
      className={`${sizes[size]} ${bg} rounded-full flex items-center justify-center font-bold flex-none`}
    >
      {member.initials}
    </div>
  );
}
