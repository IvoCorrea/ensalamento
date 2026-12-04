"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

interface NavItem {
  href: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Início" },
  { href: "/cursos", label: "Cursos e Matrizes" },
  { href: "/turmas", label: "Turmas e Ofertas" },
  { href: "/professores", label: "Professores" },
  { href: "/salas", label: "Salas" },
  { href: "/grade", label: "Grade Horária" },
  { href: "/validacao", label: "Validação" },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      <aside className="w-full lg:w-56 bg-slate-900 text-slate-100 shrink-0 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="px-4 py-4 border-b border-slate-800 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center px-2 h-6 rounded-md bg-blue-600 text-white font-semibold text-xs">
              SOMA
            </span>
            <span className="text-sm font-medium text-white tracking-tight">
              Ensalamento
            </span>
          </Link>
          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px] font-medium">
            2026.1
          </span>
        </div>

        <nav className="p-2.5 flex-1 overflow-x-auto lg:overflow-visible flex lg:flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-lg text-xs transition-colors shrink-0 lg:shrink ${
                  isActive
                    ? "bg-blue-600 text-white font-medium"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white font-normal"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">{children}</div>
    </div>
  );
}
