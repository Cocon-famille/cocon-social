"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Le fil" },
  { href: "/album", label: "Album" },
  { href: "/dates", label: "Dates" },
  { href: "/famille", label: "Famille" },
] as const;

function TabIcon({ label, active }: { label: (typeof tabs)[number]["label"]; active: boolean }) {
  const color = active ? "var(--color-terracotta)" : "var(--color-discret)";
  const border = active ? "3px solid var(--color-terracotta)" : "3px solid var(--color-discret)";

  if (label === "Le fil") {
    return (
      <span
        className="block w-6 h-6 rounded-t-full box-border"
        style={{ border, borderBottom: "none" }}
      />
    );
  }
  if (label === "Album") {
    return <span className="block w-6 h-5 rounded-[5px] box-border" style={{ border }} />;
  }
  if (label === "Dates") {
    return <span className="block w-6 h-6 rounded-[7px] box-border" style={{ border }} />;
  }
  return <span className="block w-6 h-6 rounded-full box-border" style={{ border, color }} />;
}

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="bg-ivoire border-t border-bordure px-4 py-3 flex justify-between items-center">
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-col items-center gap-1.5 min-w-16 no-underline ${
              active ? "text-terracotta" : "text-discret"
            }`}
          >
            <TabIcon label={tab.label} active={active} />
            <span className={`text-xs ${active ? "font-bold" : ""}`}>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
