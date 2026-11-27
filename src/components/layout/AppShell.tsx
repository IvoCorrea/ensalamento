"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import InfoButton from "@/components/ui/InfoButton";

interface NavItem {
  href: string;
  label: string;
  info: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Painel Inicial",
    info: "Visão executiva do período letivo, indicadores gerais e acesso rápido às turmas.",
  },
  {
    href: "/cursos",
    label: "Cursos e Matrizes",
    info: "Cadastro de cursos, versões de matrizes curriculares, períodos e catálogo compartilhado de disciplinas.",
  },
  {
    href: "/turmas",
    label: "Turmas e Ofertas",
    info: "Gestão de turmas por turno (Manhã/Noite), estimativa de alunos e oferta de disciplinas por modalidade.",
  },
  {
    href: "/salas",
    label: "Salas e Horários",
    info: "Inventário de salas físicas, capacidades máximas, status de manutenção e restrições de horário.",
  },
  {
    href: "/grade",
    label: "Grade e Alocação",
    info: "Visualização e edição da grade semanal por turma, por sala ou mapa diário, com geração automática.",
  },
  {
    href: "/validacao",
    label: "Validação da Proposta",
    info: "Auditoria automática de conflitos, diagnóstico de pendências e confirmação oficial da grade.",
  },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Sidebar Lateral Desktop + Topbar Mobile */}
      <aside className="w-full lg:w-68 bg-slate-900 text-slate-100 shrink-0 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between lg:block">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center px-2 h-6 rounded-md bg-blue-600 text-white font-semibold text-[11px] shadow-sm">
                SOMA
              </span>
              <span className="text-xs font-medium uppercase tracking-widest text-blue-400">
                Gestão Acadêmica
              </span>
            </div>
            <h1 className="text-sm font-medium tracking-tight text-white mt-2 leading-snug">
              Matrizes & Alocação de Salas
            </h1>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Período Ativo: <span className="font-medium text-slate-200">2026.1</span>
            </p>
          </div>
        </div>

        {/* Navegação Principal */}
        <nav className="p-3 space-y-1 flex-1 overflow-x-auto lg:overflow-visible flex lg:flex-col gap-1.5 lg:gap-1">
          <div className="hidden lg:block px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Módulos
          </div>
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <div
                key={item.href}
                className={`group flex items-center justify-between rounded-xl transition-all shrink-0 lg:shrink ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                <Link
                  href={item.href}
                  className={`flex-1 px-3.5 py-2.5 text-xs tracking-tight ${
                    isActive ? "font-medium" : "font-normal"
                  }`}
                >
                  {item.label}
                </Link>
                <span className="hidden lg:inline-flex pr-3">
                  <InfoButton
                    text={item.info}
                    align="left"
                    variant="dark"
                  />
                </span>
              </div>
            );
          })}
        </nav>

        {/* Rodapé compacto da Sidebar */}
        <div className="hidden lg:flex items-center justify-between p-3.5 m-3 rounded-xl bg-slate-800/70 border border-slate-700/70 text-[11px] text-slate-300">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="font-normal text-slate-100">Alocação Inteligente</span>
          </div>
          <InfoButton
            title="Motor de Validação"
            text="Validação contínua de capacidade física de salas, sobreposições de horários de turmas, janelas de manutenção e atividades remotas."
            align="left"
            variant="dark"
          />
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <div className="flex-1 flex flex-col min-w-0">
        {children}
      </div>
    </div>
  );
}
