"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import InfoButton from "@/components/ui/InfoButton";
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
          msg: res.erro || "Não foi possível alterar o status da proposta.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: `Status da proposta "${propostaAtual.nome}" atualizado para ${novoStatus}!`,
        });
        router.refresh();
      }
    });
  };

  if (!propostaAtual || !validacao) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
        Nenhuma proposta de grade encontrada para validação.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-normal flex items-center justify-between ${
            feedback.tipo === "ok"
              ? "bg-emerald-50 border-emerald-300 text-emerald-800"
              : "bg-red-50 border-red-300 text-red-800"
          }`}
        >
          <span>{feedback.msg}</span>
          <button
            onClick={() => setFeedback(null)}
            className="text-slate-500 hover:text-slate-800 font-medium px-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* Barra de Seleção de Proposta e Workflow de Aprovação (RF14 / RN14) */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[10px] font-medium uppercase tracking-wider text-slate-400 mb-1">
              Proposta Auditada
            </label>
            <select
              value={propostaAtual.id}
              onChange={(e) =>
                router.push(`/validacao?proposta=${e.target.value}`)
              }
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-normal text-slate-900"
            >
              {propostas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome} [{p.status}]
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium uppercase ${
                propostaAtual.status === "CONFIRMADA"
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                  : propostaAtual.status === "EM_ANALISE"
                  ? "bg-amber-100 text-amber-800 border border-amber-300"
                  : "bg-slate-100 text-slate-700 border border-slate-300"
              }`}
            >
              Workflow: {propostaAtual.status}
            </span>
          </div>
        </div>

        {/* Botões de Transição de Status (RF14) */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isPending || propostaAtual.status === "RASCUNHO"}
            onClick={() => handleAlterarStatus("RASCUNHO")}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 font-medium text-xs"
          >
            Voltar p/ Rascunho
          </button>
          <button
            type="button"
            disabled={isPending || propostaAtual.status === "EM_ANALISE"}
            onClick={() => handleAlterarStatus("EM_ANALISE")}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-medium text-xs"
          >
            Enviar p/ Em Análise
          </button>
          <button
            type="button"
            disabled={isPending || propostaAtual.status === "CONFIRMADA"}
            onClick={() => handleAlterarStatus("CONFIRMADA")}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-medium text-xs shadow-2xs"
          >
            ✓ Confirmar e Oficializar Proposta
          </button>
        </div>
      </section>

      {/* Banner de Diagnóstico Geral */}
      <section
        className={`rounded-2xl border p-6 shadow-xs ${
          validacao.statusValidacao === "VALIDA_COMPLETA"
            ? "bg-emerald-50/90 border-emerald-300 text-emerald-950"
            : validacao.statusValidacao === "VALIDA_PARCIAL"
            ? "bg-amber-50/90 border-amber-300 text-amber-950"
            : "bg-red-50/90 border-red-300 text-red-950"
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-widest opacity-75">
              Resultado da Auditoria da Grade
            </span>
            <div className="flex items-center gap-2 mt-1">
              <h2 className="text-xl font-semibold">
                {validacao.statusValidacao === "VALIDA_COMPLETA" &&
                  "✓ Proposta Válida e Completa"}
                {validacao.statusValidacao === "VALIDA_PARCIAL" &&
                  "⚠ Proposta Válida Parcialmente (Sem Conflitos, mas Incompleta)"}
                {validacao.statusValidacao === "COM_CONFLITOS" &&
                  "✕ Proposta com Conflitos Detectados"}
              </h2>
              <InfoButton
                text={
                  validacao.statusValidacao === "VALIDA_COMPLETA"
                    ? "Todas as atividades do semestre estão alocadas e nenhuma restrição de espaço ou horário foi violada. A proposta está pronta para confirmação oficial."
                    : validacao.statusValidacao === "VALIDA_PARCIAL"
                    ? `Não há conflito de salas ou horários nas ${validacao.totalAlocacoes} aulas alocadas, porém ainda existem ${validacao.componentesPendentes} atividade(s) aguardando horário/sala.`
                    : `Foram detectadas ${validacao.totalConflitos} sobreposição(ões) ou restrição(ões) não atendidas (choque de sala, choque de turma ou capacidade insuficiente). Corrija os conflitos antes de oficializar a grade.`
                }
              />
            </div>
          </div>

          <Link
            href={`/grade?proposta=${propostaAtual.id}`}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs shrink-0"
          >
            Ir para Grade e Ajustar →
          </Link>
        </div>

        {/* Métricas de Auditoria */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-black/10">
          <div className="bg-white/80 p-3.5 rounded-xl">
            <span className="text-[10px] font-medium uppercase text-slate-500">
              Total de Componentes
            </span>
            <div className="text-xl font-semibold text-slate-900">
              {validacao.totalComponentesSemestre}
            </div>
          </div>
          <div className="bg-white/80 p-3.5 rounded-xl">
            <span className="text-[10px] font-medium uppercase text-slate-500">
              Alocados na Grade
            </span>
            <div className="text-xl font-semibold text-emerald-700">
              {validacao.totalAlocacoes}
            </div>
          </div>
          <div className="bg-white/80 p-3.5 rounded-xl">
            <span className="text-[10px] font-medium uppercase text-slate-500">
              Pendentes
            </span>
            <div className="text-xl font-semibold text-amber-700">
              {validacao.componentesPendentes}
            </div>
          </div>
          <div className="bg-white/80 p-3.5 rounded-xl">
            <span className="text-[10px] font-medium uppercase text-slate-500">
              Conflitos
            </span>
            <div className="text-xl font-semibold text-red-700">
              {validacao.totalConflitos}
            </div>
          </div>
        </div>
      </section>

      {/* Grid de Auditoria: Conflitos Detectados + Atividades Não Alocadas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Lista de Conflitos */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-medium text-slate-900">
                1. Relatório de Conflitos de Horários e Salas
              </h3>
              <InfoButton text="Verificação de sobreposições de sala, choque de horários de turmas e capacidade física." />
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                validacao.conflitos.length === 0
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {validacao.conflitos.length}
            </span>
          </div>

          {validacao.conflitos.length === 0 ? (
            <div className="p-8 text-center space-y-1">
              <div className="text-sm font-medium text-emerald-700">
                ✓ Zero conflitos detectados!
              </div>
              <p className="text-xs text-slate-500">
                Nenhuma sobreposição de sala, choque de horário de turma ou violação de capacidade física.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {validacao.conflitos.map((c, idx) => (
                <div key={idx} className="p-4 bg-red-50/40 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-red-100 text-red-800 font-medium text-[10px] uppercase">
                      {c.tipo}
                    </span>
                    <span className="text-[10px] font-medium text-red-600 uppercase">
                      Conflito Impeditivo
                    </span>
                  </div>
                  <p className="text-xs font-normal text-slate-900 leading-relaxed">
                    {c.mensagem}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Lista de Atividades Não Alocadas */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-medium text-slate-900">
                2. Atividades Não Alocadas e Diagnóstico
              </h3>
              <InfoButton text="Lista de disciplinas com componentes pendentes de alocação no semestre e diagnóstico automático de salas disponíveis." />
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                componentesNaoAlocados.length === 0
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {componentesNaoAlocados.length}
            </span>
          </div>

          {componentesNaoAlocados.length === 0 ? (
            <div className="p-8 text-center space-y-1">
              <div className="text-sm font-medium text-emerald-700">
                ✓ 100% das atividades ofertadas foram alocadas!
              </div>
              <p className="text-xs text-slate-500">
                Todas as disciplinas presenciais, híbridas e remotas possuem horário definido na proposta.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {componentesNaoAlocados.map((comp) => {
                const salasCapazes =
                  totalSalasCapazesPorTurma[comp.oferta.turma.codigo] ?? 0;
                const motivoDiagnostico = !comp.requerSalaFisica
                  ? "Atividade remota ou online aguardando alocação automática ou definição de horário no sábado."
                  : salasCapazes === 0
                  ? `Impedimento de capacidade: a turma possui ${comp.oferta.turma.qtdAlunos} alunos, mas nenhuma sala ativa comporta essa quantidade.`
                  : `Oferta pendente de alocação (${salasCapazes} sala(s) ativa(s) comportam os ${comp.oferta.turma.qtdAlunos} alunos).`;

                return (
                  <div key={comp.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-white font-medium text-[10px]">
                          {comp.oferta.turma.codigo}
                        </span>
                        <span className="font-normal text-xs text-slate-900">
                          {comp.oferta.disciplina.nome}
                        </span>
                      </div>
                      <Link
                        href={`/grade?proposta=${propostaAtual.id}&turma=${comp.oferta.turma.codigo}`}
                        className="text-[11px] font-medium text-blue-600 hover:underline"
                      >
                        Alocar na Grade →
                      </Link>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      Modalidade: <span className="font-medium text-slate-800">{comp.oferta.modalidade}</span> •
                      Componente: <span className="font-medium text-slate-800">{comp.tipo}</span> (
                      {comp.blocosSemanais} blocos) • Alunos:{" "}
                      <span className="font-medium text-slate-800">{comp.oferta.turma.qtdAlunos}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] font-normal text-amber-900">
                      <span className="font-medium">Diagnóstico:</span> {motivoDiagnostico}
                    </div>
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
