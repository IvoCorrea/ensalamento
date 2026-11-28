"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { atualizarStatusPropostaAction } from "@/app/actions/grade-actions";

interface PropostaItem {
  id: string;
  nome: string;
  status: "RASCUNHO" | "EM_ANALISE" | "CONFIRMADA";
  geradaAutomaticamente: boolean;
}

interface ConflitoItem {
  tipo: string;
  severidade: string;
  mensagem: string;
  alocacaoIds: string[];
}

interface PendenteItem {
  id: string;
  tipo: "PRESENCIAL" | "REMOTO";
  blocosSemanais: number;
  requerSalaFisica: boolean;
  oferta: {
    modalidade: string;
    turma: {
      codigo: string;
      turno: "MANHA" | "NOITE";
      qtdAlunos: number;
      curso: { codigo: string; nome: string };
    };
    disciplina: {
      codigo: string;
      nome: string;
    };
  };
}

export default function ValidacaoPropostaClient({
  propostaAtual,
  propostas,
  validacao,
  componentesNaoAlocados,
  totalSalasCapazesPorTurma,
}: {
  propostaAtual: PropostaItem | null;
  propostas: PropostaItem[];
  validacao: {
    propostaId: string;
    propostaNome: string;
    statusProposta: string;
    statusValidacao: "VALIDA_COMPLETA" | "VALIDA_PARCIAL" | "COM_CONFLITOS";
    valida: boolean;
    totalAlocacoes: number;
    totalComponentesSemestre: number;
    componentesPendentes: number;
    totalConflitos: number;
    conflitos: ConflitoItem[];
  } | null;
  componentesNaoAlocados: PendenteItem[];
  totalSalasCapazesPorTurma: Record<string, number>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    tipo: "ok" | "erro";
    msg: string;
  } | null>(null);

  const handleAlterarStatus = (
    novoStatus: "RASCUNHO" | "EM_ANALISE" | "CONFIRMADA"
  ) => {
    if (!propostaAtual) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await atualizarStatusPropostaAction({
        propostaId: propostaAtual.id,
        novoStatus,
      });
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Não foi possível alterar o status.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: `Status atualizado para ${novoStatus}.`,
        });
        router.refresh();
      }
    });
  };

  if (!propostaAtual || !validacao) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
        Nenhuma proposta encontrada.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          className={`px-3.5 py-2.5 rounded-lg border text-xs flex items-center justify-between ${
            feedback.tipo === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          <span>{feedback.msg}</span>
          <button
            onClick={() => setFeedback(null)}
            className="text-slate-500 hover:text-slate-800 px-1.5 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Seleção e Aprovação em linha única */}
      <section className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={propostaAtual.id}
            onChange={(e) =>
              router.push(`/validacao?proposta=${e.target.value}`)
            }
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-900"
          >
            {propostas.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome} [{p.status}]
              </option>
            ))}
          </select>

          <Link
            href={`/grade?proposta=${propostaAtual.id}`}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs"
          >
            Ver na Grade →
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isPending || propostaAtual.status === "RASCUNHO"}
            onClick={() => handleAlterarStatus("RASCUNHO")}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 font-medium text-xs cursor-pointer"
          >
            Rascunho
          </button>
          <button
            type="button"
            disabled={isPending || propostaAtual.status === "EM_ANALISE"}
            onClick={() => handleAlterarStatus("EM_ANALISE")}
            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-medium text-xs cursor-pointer"
          >
            Em Análise
          </button>
          <button
            type="button"
            disabled={isPending || propostaAtual.status === "CONFIRMADA"}
            onClick={() => handleAlterarStatus("CONFIRMADA")}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-medium text-xs cursor-pointer"
          >
            Confirmar Grade
          </button>
        </div>
      </section>

      {/* Resumo enxuto de auditoria */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-500">Total</span>
          <div className="text-xl font-semibold text-slate-900 mt-0.5">
            {validacao.totalComponentesSemestre}
          </div>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-500">Alocados</span>
          <div className="text-xl font-semibold text-emerald-700 mt-0.5">
            {validacao.totalAlocacoes}
          </div>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-500">Pendentes</span>
          <div className="text-xl font-semibold text-amber-600 mt-0.5">
            {validacao.componentesPendentes}
          </div>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-500">Conflitos</span>
          <div
            className={`text-xl font-semibold mt-0.5 ${
              validacao.totalConflitos > 0 ? "text-red-600" : "text-emerald-700"
            }`}
          >
            {validacao.totalConflitos}
          </div>
        </div>
      </section>

      {/* Conflitos e Pendências lado a lado */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-900">Conflitos</h2>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                validacao.conflitos.length === 0
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {validacao.conflitos.length}
            </span>
          </div>

          {validacao.conflitos.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              Nenhum conflito de sala ou horário.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {validacao.conflitos.map((c, idx) => (
                <div key={idx} className="p-3.5 space-y-1">
                  <span className="inline-block px-1.5 py-0.5 rounded bg-red-50 text-red-700 font-medium text-[10px] uppercase">
                    {c.tipo}
                  </span>
                  <p className="text-xs text-slate-800">{c.mensagem}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-900">Pendências</h2>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                componentesNaoAlocados.length === 0
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {componentesNaoAlocados.length}
            </span>
          </div>

          {componentesNaoAlocados.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              Todas as disciplinas estão alocadas.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {componentesNaoAlocados.map((comp) => {
                const salasCapazes =
                  totalSalasCapazesPorTurma[comp.oferta.turma.codigo] ?? 0;
                const diag = !comp.requerSalaFisica
                  ? "Remoto / Sábado"
                  : salasCapazes === 0
                  ? `Sem sala para ${comp.oferta.turma.qtdAlunos} alunos`
                  : `${salasCapazes} sala(s) compatível(is)`;

                return (
                  <div
                    key={comp.id}
                    className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="truncate">
                        <span className="font-semibold text-slate-900 mr-1.5">
                          {comp.oferta.turma.codigo}
                        </span>
                        <span className="text-slate-800">
                          {comp.oferta.disciplina.nome}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {comp.tipo} ({comp.blocosSemanais} aulas) • {diag}
                      </div>
                    </div>
                    <Link
                      href={`/grade?proposta=${propostaAtual.id}&turma=${comp.oferta.turma.codigo}`}
                      className="text-blue-600 hover:underline font-medium shrink-0"
                    >
                      Alocar →
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
