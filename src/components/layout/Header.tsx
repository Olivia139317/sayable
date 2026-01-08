"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useTheme } from "@/hooks/use-theme";
import { THEMES } from "@/lib/themes";

export function Header() {
  const pathname = usePathname();
  const { theme, changeTheme, mounted } = useTheme();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container max-w-2xl mx-auto flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-xl font-bold text-primary-600">
            Sayable
          </Link>
          <nav className="flex items-center gap-4">
            <Link
              href="/"
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary-600",
                pathname === "/" ? "bg-primary-600 text-white px-3 py-1.5 rounded-md" : "text-slate-600"
              )}
            >
              首页
            </Link>
            <Link
              href="/saved"
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary-600",
                pathname === "/saved" ? "bg-primary-600 text-white px-3 py-1.5 rounded-md" : "text-slate-600"
              )}
            >
              收藏
            </Link>
            <Link
              href="/history"
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary-600",
                pathname === "/history" ? "bg-primary-600 text-white px-3 py-1.5 rounded-md" : "text-slate-600"
              )}
            >
              历史
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          {mounted && THEMES.map((t) => {
            const isSelected = theme === t.name;
            return (
              <button
                key={t.name}
                onClick={() => changeTheme(t.name)}
                className={cn(
                  "rounded-full transition-all duration-200",
                  isSelected 
                    ? `w-6 h-6 border-2 border-slate-200 ${t.color.replace('bg-', 'bg-opacity-20 ')} ring-2 ring-primary-600 ring-offset-2`
                    : `w-4 h-4 ${t.color} hover:scale-110`
                )}
                aria-label={`Select ${t.label} theme`}
              >
                {isSelected && (
                  <div className={cn("w-full h-full rounded-full opacity-20", t.color)} />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
