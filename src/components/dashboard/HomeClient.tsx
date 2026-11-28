"use client";

import { useState } from "react";
import Link from "next/link";

interface ResumoDashboard {
  totalCursos: number;
  totalMatrizes: number;
  totalDisciplinas: number;
  totalTurmas: number;
  turmasManha: number;
  turmasNoite: number;
  totalSalas: number;
  salasAtivas: number;
  salasManutencao: number;
  totalComponentes: number;
  componentesAlocados: number;
  componentesPendentes: number;
  totalConflitos: number;
}

interface TurmaResumo {
  id: string;
  codigo: string;
  cursoCodigo: string;
  cursoNome: string;
  periodoNumero: number | null;
  turno: "MANHA" | "NOITE";
  qtdAlunos: number;
  totalOfertas: number;
  totalComponentes: number;
  componentesAlocados: number;
}

interface CursoResumo {
  id: string;
  codigo: string;
  nome: string;
  matrizesCount: number;
  turmasCount: number;
}

interface PropostaResumo {
  id: string;
  nome: string;
  status: string;
  alocacoesCount: number;
}

interface HomeClientProps {
  periodoCodigo: string;
  statusValidacao: string | null;
  resumo: ResumoDashboard;
  turmas: TurmaResumo[];
  cursos: CursoResumo[];
  propostas: PropostaResumo[];
}

type SecaoHome = "RESUMO" | "TURMAS" | "CURSOS" | "PROPOSTAS";

export default function HomeClient({
  periodoCodigo,
  statusValidacao,
  resumo,
  turmas,
  cursos,
  propostas,
}: HomeClientProps) {
  const [secao, setSecao] = useState<SecaoHome>("RESUMO");

  const percentualAlocado =
    resumo.totalComponentes > 0
      ? Math.round((resumo.componentesAlocados / resumo.totalComponentes) * 100)
      : 0;

  const statusBadge = () => {
    if (!statusValidacao) return null;
    if (statusValidacao === "VALIDA_COMPLETA") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Grade Válida
        </span>
      );
    }
    if (statusValidacao === "VALIDA_PARCIAL") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          {resumo.componentesPendentes} pendente(s)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
        {resumo.totalConflitos} conflito(s)
      </span>
    );
  };

  const SECOES: { id: SecaoHome; label: string; count?: number }[] = [
    { id: "RESUMO", label: "Visão Geral" },
    { id: "TURMAS", label: "Turmas", count: turmas.length },
    { id: "CURSOS", label: "Cursos", count: cursos.length },
    { id: "PROPOSTAS", label: "Propostas", count: propostas.length },
  ];

  return (
    <div className="space-y-5">
      {/* Cabeçalho enxuto */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Painel Inicial
          </h1>
          <span className="px-2 py-0.5 rounded bg-slate-200/70 text-slate-700 text-xs font-medium">
            {periodoCodigo}
          </span>
          {statusBadge()}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/turmas"
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs transition-colors"
          >
            Gerenciar Turmas
          </Link>
          <Link
            href="/grade"
            className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs transition-colors"
          >
            Abrir Grade →
          </Link>
        </div>
      </header>

      {/* Navegação em Seções da Home */}
      <nav
        aria-label="Seções do painel"
        className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto"
      >
        {SECOES.map((s) => {
          const ativa = secao === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSecao(s.id)}
              className={`px-4 py-2.5 text-xs font-medium border-b-2 -mb-px transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                ativa
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <span>{s.label}</span>
              {typeof s.count === "number" && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    ativa
                      ? "bg-blue-50 text-blue-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {s.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* SEÇÃO 1: VISÃO GERAL */}
      {secao === "RESUMO" && (
        <div className="space-y-5">
          {/* 4 Indicadores Essenciais */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/grade"
              className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 transition-colors"
            >
              <span className="text-xs text-slate-500">Alocação da Grade</span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-semibold text-slate-900">
                  {percentualAlocado}%
                </span>
                <span className="text-xs text-slate-400">
                  ({resumo.componentesAlocados}/{resumo.totalComponentes})
                </span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full"
                  style={{ width: `${percentualAlocado}%` }}
                />
              </div>
            </Link>

            <Link
              href="/validacao"
              className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 transition-colors"
            >
              <span className="text-xs text-slate-500">Pendências</span>
              <div
                className={`text-2xl font-semibold mt-1 ${
                  resumo.componentesPendentes > 0
                    ? "text-amber-600"
                    : "text-slate-900"
                }`}
              >
                {resumo.componentesPendentes}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {resumo.componentesPendentes === 0
                  ? "Tudo alocado"
                  : "Aguardando horário"}
              </p>
            </Link>

            <Link
              href="/validacao"
              className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 transition-colors"
            >
              <span className="text-xs text-slate-500">Conflitos</span>
              <div
                className={`text-2xl font-semibold mt-1 ${
                  resumo.totalConflitos > 0
                    ? "text-red-600"
                    : "text-emerald-700"
                }`}
              >
                {resumo.totalConflitos}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {resumo.totalConflitos === 0 ? "Sem choques" : "Requer ajuste"}
              </p>
            </Link>

            <Link
              href="/salas"
              className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 transition-colors"
            >
              <span className="text-xs text-slate-500">Salas Operacionais</span>
              <div className="text-2xl font-semibold text-slate-900 mt-1">
                {resumo.salasAtivas}
                <span className="text-sm font-normal text-slate-400">
                  /{resumo.totalSalas}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {resumo.salasManutencao > 0
                  ? `${resumo.salasManutencao} em manutenção`
                  : "Todas disponíveis"}
              </p>
            </Link>
          </section>

          {/* Atalhos Rápidos por Seção */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => setSecao("TURMAS")}
              className="text-left bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 transition-colors cursor-pointer flex items-center justify-between"
            >
              <div>
                <div className="text-sm font-medium text-slate-900">
                  Turmas Ativas
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {resumo.totalTurmas} turmas ({resumo.turmasManha} manhã •{" "}
                  {resumo.turmasNoite} noite)
                </div>
              </div>
              <span className="text-xs font-medium text-blue-600">Ver →</span>
            </button>

            <button
              type="button"
              onClick={() => setSecao("CURSOS")}
              className="text-left bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 transition-colors cursor-pointer flex items-center justify-between"
            >
              <div>
                <div className="text-sm font-medium text-slate-900">
                  Cursos e Matrizes
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {resumo.totalCursos} cursos • {resumo.totalDisciplinas}{" "}
                  disciplinas
                </div>
              </div>
              <span className="text-xs font-medium text-blue-600">Ver →</span>
            </button>

            <button
              type="button"
              onClick={() => setSecao("PROPOSTAS")}
              className="text-left bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 transition-colors cursor-pointer flex items-center justify-between"
            >
              <div>
                <div className="text-sm font-medium text-slate-900">
                  Propostas de Grade
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {propostas.length} versão(ões) salva(s)
                </div>
              </div>
              <span className="text-xs font-medium text-blue-600">Ver →</span>
            </button>
          </section>
        </div>
      )}

      {/* SEÇÃO 2: TURMAS */}
      {secao === "TURMAS" && (
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-900">
              Turmas do Semestre
            </h2>
            <Link
              href="/turmas"
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              Editar turmas e ofertas →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-medium text-slate-500">
                  <th className="py-2.5 px-4">Turma</th>
                  <th className="py-2.5 px-4">Curso</th>
                  <th className="py-2.5 px-4">Turno</th>
                  <th className="py-2.5 px-4">Alunos</th>
                  <th className="py-2.5 px-4">Alocação</th>
                  <th className="py-2.5 px-4 text-right">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {turmas.map((t) => {
                  const pct =
                    t.totalComponentes > 0
                      ? Math.round(
                          (t.componentesAlocados / t.totalComponentes) * 100
                        )
                      : 0;
                  return (
                    <tr key={t.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-medium text-blue-700">
                        {t.codigo}
                      </td>
                      <td className="py-3 px-4 text-slate-800">
                        {t.cursoNome}
                        {t.periodoNumero ? (
                          <span className="text-slate-400 ml-1.5">
                            • {t.periodoNumero}º Per.
                          </span>
                        ) : null}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                            t.turno === "MANHA"
                              ? "bg-amber-50 text-amber-800"
                              : "bg-indigo-50 text-indigo-800"
                          }`}
                        >
                          {t.turno === "MANHA" ? "Manhã" : "Noite"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{t.qtdAlunos}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                pct === 100 ? "bg-emerald-500" : "bg-blue-500"
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-slate-600">
                            {t.componentesAlocados}/{t.totalComponentes}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/grade?turma=${t.codigo}`}
                          className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 font-medium text-[11px] transition-colors"
                        >
                          Ver Grade
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* SEÇÃO 3: CURSOS */}
      {secao === "CURSOS" && (
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-900">
              Cursos Cadastrados
            </h2>
            <Link
              href="/cursos"
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              Gerenciar cursos e matrizes →
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {cursos.map((c) => (
              <div
                key={c.id}
                className="px-4 py-3 flex items-center justify-between text-xs hover:bg-slate-50/70"
              >
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-medium text-[11px]">
                    {c.codigo}
                  </span>
                  <span className="text-slate-900">{c.nome}</span>
                </div>
                <div className="text-slate-500">
                  {c.matrizesCount} matriz(es) • {c.turmasCount} turma(s)
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SEÇÃO 4: PROPOSTAS */}
      {secao === "PROPOSTAS" && (
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-900">
              Propostas de Grade Recentes
            </h2>
            <Link
              href="/validacao"
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              Validar propostas →
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {propostas.slice(0, 6).map((p) => (
              <div
                key={p.id}
                className="px-4 py-3 flex items-center justify-between text-xs hover:bg-slate-50/70"
              >
                <div>
                  <span className="text-slate-900">{p.nome}</span>
                  <span className="text-slate-400 ml-2">
                    • {p.alocacoesCount} aulas
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-medium uppercase ${
                      p.status === "CONFIRMADA"
                        ? "bg-emerald-50 text-emerald-700"
                        : p.status === "EM_ANALISE"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {p.status}
                  </span>
                  <Link
                    href={`/grade?proposta=${p.id}`}
                    className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-[11px]"
                  >
                    Abrir
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
