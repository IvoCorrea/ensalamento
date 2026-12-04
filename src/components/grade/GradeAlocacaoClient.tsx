"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  gerarNovaPropostaAutomaticaAction,
  atualizarAlocacaoManualAction,
  criarAlocacaoManualAction,
  removerAlocacaoAction,
} from "@/app/actions/grade-actions";

interface TurmaItem {
  id: string;
  codigo: string;
  turno: "MANHA" | "NOITE";
  qtdAlunos: number;
  curso: { codigo: string; nome: string };
  periodoCurricular: { numero: number; nome: string } | null;
}

interface SalaItem {
  id: string;
  codigo: string;
  bloco: string;
  andar: string;
  capacidade: number;
  emManutencao: boolean;
  disponibilidades: {
    id: string;
    diaSemana: string;
    horaInicio: string;
    horaFim: string;
    disponivel: boolean;
    motivo: string | null;
  }[];
}

interface AlocacaoItem {
  id: string;
  componenteId: string;
  salaId: string | null;
  diaSemana: "SEGUNDA" | "TERCA" | "QUARTA" | "QUINTA" | "SEXTA" | "SABADO";
  horaInicio: string;
  horaFim: string;
  status: string;
  sala: SalaItem | null;
  componente: {
    id: string;
    tipo: "PRESENCIAL" | "REMOTO";
    blocosSemanais: number;
    requerSalaFisica: boolean;
    oferta: {
      modalidade: string;
      professor?: { id: string; nome: string } | null;
      turma: TurmaItem;
      disciplina: {
        id: string;
        codigo: string;
        nome: string;
      };
    };
  };
}

interface ComponentePendenteItem {
  id: string;
  tipo: "PRESENCIAL" | "REMOTO";
  blocosSemanais: number;
  requerSalaFisica: boolean;
  oferta: {
    modalidade: string;
    professor?: { id: string; nome: string } | null;
    turma: {
      id: string;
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

interface SlotTempo {
  inicio: string;
  fim: string;
  label: string;
}

const DIAS_SEMANA = [
  { key: "SEGUNDA", label: "Segunda", curto: "Seg" },
  { key: "TERCA", label: "Terça", curto: "Ter" },
  { key: "QUARTA", label: "Quarta", curto: "Qua" },
  { key: "QUINTA", label: "Quinta", curto: "Qui" },
  { key: "SEXTA", label: "Sexta", curto: "Sex" },
] as const;

function paraMinutos(h: string): number {
  const [hh, mm] = h.split(":").map(Number);
  return hh * 60 + mm;
}

function cobreSlot(
  alocInicio: string,
  alocFim: string,
  slotInicio: string,
  slotFim: string
): boolean {
  return (
    paraMinutos(alocInicio) <= paraMinutos(slotInicio) &&
    paraMinutos(alocFim) >= paraMinutos(slotFim)
  );
}

export default function GradeAlocacaoClient({
  propostaAtual,
  propostas,
  turmas,
  salas,
  alocacoes,
  componentesNaoAlocados,
  validacao,
  slotsManha,
  slotsNoite,
  turmaInicialCodigo,
  modoInicial,
  salaInicialId,
}: {
  propostaAtual: { id: string; nome: string; status: string } | null;
  propostas: { id: string; nome: string; status: string }[];
  turmas: TurmaItem[];
  salas: SalaItem[];
  alocacoes: AlocacaoItem[];
  componentesNaoAlocados: ComponentePendenteItem[];
  validacao: {
    statusValidacao: string;
    totalConflitos: number;
    conflitos: {
      tipo: string;
      mensagem: string;
      alocacaoIds: string[];
    }[];
  } | null;
  slotsManha: SlotTempo[];
  slotsNoite: SlotTempo[];
  turmaInicialCodigo?: string;
  modoInicial?: string;
  salaInicialId?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [modoVisao, setModoVisao] = useState<"TURMA" | "SALA" | "MAPA">(
    modoInicial === "sala" ? "SALA" : modoInicial === "mapa" ? "MAPA" : "TURMA"
  );

  const turmaDefault =
    turmas.find((t) => t.codigo === turmaInicialCodigo) ?? turmas[0] ?? null;
  const [turmaSelecionadaCodigo, setTurmaSelecionadaCodigo] = useState<string>(
    turmaDefault?.codigo ?? ""
  );

  const [salaSelecionadaId, setSalaSelecionadaId] = useState<string>(
    salaInicialId && salas.some((s) => s.id === salaInicialId)
      ? salaInicialId
      : salas[0]?.id ?? ""
  );
  const [turnoSalaVisao, setTurnoSalaVisao] = useState<"MANHA" | "NOITE">(
    "NOITE"
  );
  const [diaMapaVisao, setDiaMapaVisao] = useState<
    "SEGUNDA" | "TERCA" | "QUARTA" | "QUINTA" | "SEXTA"
  >("SEGUNDA");

  const [mostrarOutrasTurmas, setMostrarOutrasTurmas] = useState(false);
  const [feedback, setFeedback] = useState<{
    tipo: "ok" | "erro";
    msg: string;
  } | null>(null);

  // Modal de Edição
  const [alocacaoEditando, setAlocacaoEditando] =
    useState<AlocacaoItem | null>(null);
  const [editDia, setEditDia] = useState<AlocacaoItem["diaSemana"]>("SEGUNDA");
  const [editHoraInicio, setEditHoraInicio] = useState("18:30");
  const [editHoraFim, setEditHoraFim] = useState("20:10");
  const [editSalaId, setEditSalaId] = useState<string>("");
  const [forcarConflito, setForcarConflito] = useState(false);

  // Modal de Nova Alocação Manual
  const [componenteAlocando, setComponenteAlocando] =
    useState<ComponentePendenteItem | null>(null);
  const [novoDia, setNovoDia] =
    useState<AlocacaoItem["diaSemana"]>("SEGUNDA");
  const [novoInicio, setNovoInicio] = useState("18:30");
  const [novoFim, setNovoFim] = useState("20:10");
  const [novaSalaId, setNovaSalaId] = useState<string>("");

  const turmaAtual =
    turmas.find((t) => t.codigo === turmaSelecionadaCodigo) ??
    turmas[0] ??
    null;

  const salaAtual =
    salas.find((s) => s.id === salaSelecionadaId) ?? salas[0] ?? null;

  const slotsAtivosTurma =
    turmaAtual?.turno === "MANHA" ? slotsManha : slotsNoite;

  const slotsAtivosSala =
    turnoSalaVisao === "MANHA" ? slotsManha : slotsNoite;

  const idsComConflito = new Set<string>();
  validacao?.conflitos.forEach((c) =>
    c.alocacaoIds.forEach((id) => idsComConflito.add(id))
  );

  const abrirModalEdicao = (aloc: AlocacaoItem) => {
    setAlocacaoEditando(aloc);
    setEditDia(aloc.diaSemana);
    setEditHoraInicio(aloc.horaInicio);
    setEditHoraFim(aloc.horaFim);
    setEditSalaId(aloc.salaId ?? "");
    setForcarConflito(false);
  };

  const abrirModalAlocarPendente = (comp: ComponentePendenteItem) => {
    setComponenteAlocando(comp);
    if (!comp.requerSalaFisica) {
      setNovoDia("SABADO");
      setNovoInicio("08:00");
      setNovoFim("11:20");
      setNovaSalaId("");
    } else {
      setNovoDia("SEXTA");
      if (comp.oferta.turma.turno === "MANHA") {
        setNovoInicio("07:30");
        setNovoFim(comp.blocosSemanais === 3 ? "10:00" : "09:10");
      } else {
        setNovoInicio("18:30");
        setNovoFim(comp.blocosSemanais === 3 ? "21:00" : "20:10");
      }
      const salaCapaz = salas.find(
        (s) => !s.emManutencao && s.capacidade >= comp.oferta.turma.qtdAlunos
      );
      setNovaSalaId(salaCapaz?.id ?? salas[0]?.id ?? "");
    }
  };

  const handleGerarPropostaAutomatica = () => {
    setFeedback(null);
    startTransition(async () => {
      const res = await gerarNovaPropostaAutomaticaAction();
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Erro ao gerar proposta.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: `Nova proposta gerada (${res.totalAlocados} alocações).`,
        });
        if (res.propostaId) {
          router.push(
            `/grade?proposta=${res.propostaId}&turma=${turmaSelecionadaCodigo}`
          );
        }
        router.refresh();
      }
    });
  };

  const handleSalvarEdicaoAlocacao = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alocacaoEditando) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await atualizarAlocacaoManualAction({
        alocacaoId: alocacaoEditando.id,
        diaSemana: editDia,
        horaInicio: editHoraInicio,
        horaFim: editHoraFim,
        salaId:
          editDia === "SABADO" || !alocacaoEditando.componente.requerSalaFisica
            ? null
            : editSalaId || null,
        forcarMesmoComConflito: forcarConflito,
      });

      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Conflito detectado ao atualizar alocação.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: "Alocação atualizada.",
        });
        setAlocacaoEditando(null);
        router.refresh();
      }
    });
  };

  const handleRemoverAlocacao = (alocacaoId: string) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await removerAlocacaoAction(alocacaoId);
      if (res.sucesso) {
        setFeedback({
          tipo: "ok",
          msg: "Alocação removida.",
        });
        setAlocacaoEditando(null);
        router.refresh();
      }
    });
  };

  const handleSalvarNovaAlocacaoManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!componenteAlocando || !propostaAtual) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await criarAlocacaoManualAction({
        propostaId: propostaAtual.id,
        componenteId: componenteAlocando.id,
        diaSemana: novoDia,
        horaInicio: novoInicio,
        horaFim: novoFim,
        salaId:
          novoDia === "SABADO" || !componenteAlocando.requerSalaFisica
            ? null
            : novaSalaId || null,
        forcarMesmoComConflito: forcarConflito,
      });

      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Conflito detectado na alocação.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: "Componente alocado manualmente.",
        });
        setComponenteAlocando(null);
        router.refresh();
      }
    });
  };

  const alocacoesSabadoTurma = alocacoes.filter(
    (a) =>
      a.diaSemana === "SABADO" &&
      a.componente.oferta.turma.codigo === turmaAtual?.codigo
  );

  return (
    <div className="space-y-4">
      {/* Barra de Controles Compacta */}
      <section className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={propostaAtual?.id ?? ""}
              onChange={(e) =>
                router.push(
                  `/grade?proposta=${e.target.value}&turma=${turmaSelecionadaCodigo}`
                )
              }
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-900"
            >
              {propostas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome} [{p.status}]
                </option>
              ))}
            </select>

            {validacao && (
              <Link
                href={`/validacao?proposta=${propostaAtual?.id ?? ""}`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border ${
                  validacao.statusValidacao === "VALIDA_COMPLETA"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : validacao.statusValidacao === "VALIDA_PARCIAL"
                    ? "bg-amber-50 border-amber-200 text-amber-700"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}
              >
                <span>
                  {validacao.statusValidacao === "VALIDA_COMPLETA"
                    ? "✓ Válida"
                    : validacao.statusValidacao === "VALIDA_PARCIAL"
                    ? `${componentesNaoAlocados.length} pendente(s)`
                    : `${validacao.totalConflitos} conflito(s)`}
                </span>
                <span className="underline ml-0.5">Validar</span>
              </Link>
            )}
          </div>

          <button
            type="button"
            disabled={isPending}
            onClick={handleGerarPropostaAutomatica}
            className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs transition-colors cursor-pointer"
          >
            {isPending ? "Gerando..." : "Gerar Grade Automática"}
          </button>
        </div>

        {/* Alternador de Visão + Seletor de Turma */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 self-start">
            {(
              [
                { id: "TURMA", label: "Por Turma" },
                { id: "SALA", label: "Por Sala" },
                { id: "MAPA", label: "Mapa Diário" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setModoVisao(m.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  modoVisao === m.id
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {modoVisao === "TURMA" && (
            <div className="flex flex-wrap items-center gap-1.5">
              {turmas.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTurmaSelecionadaCodigo(t.codigo)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    t.codigo === turmaAtual?.codigo
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {t.codigo}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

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

      {/* Barra enxuta de pendentes */}
      {componentesNaoAlocados.length > 0 && (
        <section className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-amber-900 mr-1">
            Pendentes ({componentesNaoAlocados.length}):
          </span>
          {componentesNaoAlocados.map((comp) => (
            <button
              key={comp.id}
              type="button"
              onClick={() => abrirModalAlocarPendente(comp)}
              className="inline-flex items-center gap-1.5 bg-white hover:border-blue-400 px-2.5 py-1 rounded-lg border border-amber-300 text-xs cursor-pointer transition-colors"
            >
              <span className="font-semibold text-slate-800">
                {comp.oferta.turma.codigo}
              </span>
              <span className="text-slate-600">
                {comp.oferta.disciplina.nome}
              </span>
              {comp.oferta.professor && (
                <span className="text-[11px] text-slate-400">
                  ({comp.oferta.professor.nome})
                </span>
              )}
              <span className="text-blue-600 font-medium">Alocar →</span>
            </button>
          ))}
        </section>
      )}

      {/* MODO 1: POR TURMA */}
      {modoVisao === "TURMA" && turmaAtual && (
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-slate-900">
                {turmaAtual.codigo}
              </span>
              <span className="text-slate-500">• {turmaAtual.curso.nome}</span>
              <span className="px-2 py-0.5 rounded bg-slate-200/70 text-slate-700 text-[11px]">
                {turmaAtual.turno === "MANHA" ? "Manhã" : "Noite"} •{" "}
                {turmaAtual.qtdAlunos} alunos
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={mostrarOutrasTurmas}
                  onChange={(e) => setMostrarOutrasTurmas(e.target.checked)}
                />
                Comparar outras turmas
              </label>

              <Link
                href={`/turmas?turma=${turmaAtual.id}`}
                className="text-blue-600 hover:underline font-medium"
              >
                Ofertas →
              </Link>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse table-fixed min-w-[960px]">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-600 text-[11px] font-medium">
                  <th className="w-28 py-2.5 px-3 text-center border-r border-slate-200">
                    Horário
                  </th>
                  {DIAS_SEMANA.map((d) => (
                    <th
                      key={d.key}
                      className="py-2.5 px-3 text-center border-r border-slate-200"
                    >
                      {d.label}
                    </th>
                  ))}
                  <th className="w-48 py-2.5 px-3 text-center bg-teal-50/60 text-teal-800">
                    Sábado (Remoto)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {slotsAtivosTurma.map((slot, slotIdx) => (
                  <tr key={slot.inicio} className="align-top">
                    <td className="py-3.5 px-2 border-r border-slate-200 bg-slate-50/50 text-center align-middle">
                      <div className="font-medium text-slate-800 text-xs">
                        {slot.inicio}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {slot.fim}
                      </div>
                    </td>

                    {DIAS_SEMANA.map((dia) => {
                      const alocsSlot = alocacoes.filter(
                        (a) =>
                          a.diaSemana === dia.key &&
                          cobreSlot(
                            a.horaInicio,
                            a.horaFim,
                            slot.inicio,
                            slot.fim
                          )
                      );

                      const suaTurmaAlocs = alocsSlot.filter(
                        (a) =>
                          a.componente.oferta.turma.codigo ===
                          turmaAtual.codigo
                      );
                      const outrasTurmasAlocs = alocsSlot.filter(
                        (a) =>
                          a.componente.oferta.turma.codigo !==
                          turmaAtual.codigo
                      );

                      return (
                        <td
                          key={dia.key}
                          className="p-2 border-r border-slate-200 space-y-1.5 bg-white"
                        >
                          {suaTurmaAlocs.length === 0 ? (
                            <div className="py-3 text-center text-slate-300 text-xs select-none">
                              —
                            </div>
                          ) : (
                            suaTurmaAlocs.map((aloc) => {
                              const temConflito = idsComConflito.has(aloc.id);
                              return (
                                <div
                                  key={aloc.id}
                                  onClick={() => abrirModalEdicao(aloc)}
                                  className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                                    temConflito
                                      ? "bg-red-50 border-red-400"
                                      : "bg-blue-50/80 border-blue-200 hover:border-blue-400"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white font-medium text-[10px]">
                                      {aloc.sala
                                        ? `Sala ${aloc.sala.codigo}`
                                        : "Remoto"}
                                    </span>
                                    <span className="text-[10px] text-slate-500">
                                      {aloc.horaInicio}–{aloc.horaFim}
                                    </span>
                                  </div>
                                  <div className="text-slate-900 mt-1 leading-snug line-clamp-2">
                                    {aloc.componente.oferta.disciplina.nome}
                                  </div>
                                  {aloc.componente.oferta.professor && (
                                    <div className="text-[10px] text-slate-500 mt-0.5 truncate">
                                      {aloc.componente.oferta.professor.nome}
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )}

                          {mostrarOutrasTurmas &&
                            outrasTurmasAlocs.length > 0 && (
                              <div className="pt-1.5 border-t border-slate-100 space-y-1">
                                {outrasTurmasAlocs.map((ot) => (
                                  <div
                                    key={ot.id}
                                    onClick={() => abrirModalEdicao(ot)}
                                    className="px-2 py-1 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200/80 cursor-pointer text-[10px] flex items-center justify-between gap-1"
                                  >
                                    <span className="font-medium text-slate-700">
                                      {ot.componente.oferta.turma.codigo}
                                    </span>
                                    <span className="text-slate-500 truncate">
                                      {ot.sala
                                        ? `S. ${ot.sala.codigo}`
                                        : "Online"}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                        </td>
                      );
                    })}

                    {slotIdx === 0 && (
                      <td
                        rowSpan={slotsAtivosTurma.length}
                        className="p-2.5 bg-teal-50/30 align-top space-y-2"
                      >
                        {alocacoesSabadoTurma.length === 0 ? (
                          <div className="py-4 text-center text-[11px] text-slate-400">
                            Sem aulas remotas
                          </div>
                        ) : (
                          alocacoesSabadoTurma.map((aloc) => (
                            <div
                              key={aloc.id}
                              onClick={() => abrirModalEdicao(aloc)}
                              className="p-2.5 rounded-lg bg-white border border-teal-200 space-y-1 cursor-pointer hover:border-teal-400"
                            >
                              <div className="flex items-center justify-between">
                                <span className="px-1.5 py-0.5 rounded bg-teal-600 text-white font-medium text-[10px]">
                                  {aloc.componente.oferta.modalidade}
                                </span>
                                <span className="text-[10px] text-teal-800">
                                  {aloc.horaInicio}–{aloc.horaFim}
                                </span>
                              </div>
                              <div className="text-slate-900 leading-snug">
                                {aloc.componente.oferta.disciplina.nome}
                              </div>
                              {aloc.componente.oferta.professor && (
                                <div className="text-[10px] text-slate-500 truncate">
                                  {aloc.componente.oferta.professor.nome}
                                </div>
                              )}
                            </div>
                          ))
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* MODO 2: POR SALA */}
      {modoVisao === "SALA" && salaAtual && (
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={salaAtual.id}
                onChange={(e) => setSalaSelecionadaId(e.target.value)}
                className="rounded-lg bg-white border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
              >
                {salas.map((s) => (
                  <option key={s.id} value={s.id}>
                    Sala {s.codigo} ({s.capacidade} lug.)
                    {s.emManutencao ? " [Manutenção]" : ""}
                  </option>
                ))}
              </select>

              <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5">
                <button
                  type="button"
                  onClick={() => setTurnoSalaVisao("MANHA")}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    turnoSalaVisao === "MANHA"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-600"
                  }`}
                >
                  Manhã
                </button>
                <button
                  type="button"
                  onClick={() => setTurnoSalaVisao("NOITE")}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    turnoSalaVisao === "NOITE"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-600"
                  }`}
                >
                  Noite
                </button>
              </div>
            </div>

            <span className="text-xs text-slate-500">
              {salaAtual.bloco} • {salaAtual.andar} • {salaAtual.capacidade}{" "}
              lugares
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse table-fixed min-w-[850px]">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-600 text-[11px] font-medium">
                  <th className="w-28 py-2.5 px-3 text-center border-r border-slate-200">
                    Horário
                  </th>
                  {DIAS_SEMANA.map((d) => (
                    <th
                      key={d.key}
                      className="py-2.5 px-3 text-center border-r border-slate-200"
                    >
                      {d.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {slotsAtivosSala.map((slot) => (
                  <tr key={slot.inicio}>
                    <td className="py-3.5 px-2 border-r border-slate-200 bg-slate-50/50 text-center font-medium text-slate-700">
                      {slot.inicio}–{slot.fim}
                    </td>
                    {DIAS_SEMANA.map((dia) => {
                      const alocsSala = alocacoes.filter(
                        (a) =>
                          a.salaId === salaAtual.id &&
                          a.diaSemana === dia.key &&
                          cobreSlot(
                            a.horaInicio,
                            a.horaFim,
                            slot.inicio,
                            slot.fim
                          )
                      );

                      const restricao = salaAtual.disponibilidades.find(
                        (r) =>
                          !r.disponivel &&
                          r.diaSemana === dia.key &&
                          cobreSlot(
                            r.horaInicio,
                            r.horaFim,
                            slot.inicio,
                            slot.fim
                          )
                      );

                      return (
                        <td
                          key={dia.key}
                          className="p-2 border-r border-slate-200 align-top"
                        >
                          {salaAtual.emManutencao && (
                            <div className="px-2 py-1 rounded bg-red-50 text-red-700 text-[10px] mb-1">
                              Manutenção
                            </div>
                          )}
                          {restricao && (
                            <div className="px-2 py-1 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[10px] mb-1">
                              Bloqueada
                            </div>
                          )}
                          {alocsSala.length === 0 ? (
                            <div className="py-2.5 text-center text-slate-300">
                              —
                            </div>
                          ) : (
                            alocsSala.map((aloc) => (
                              <div
                                key={aloc.id}
                                onClick={() => abrirModalEdicao(aloc)}
                                className="p-2 rounded-lg bg-blue-50/80 border border-blue-200 cursor-pointer hover:border-blue-400 space-y-1"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="px-1.5 py-0.5 rounded bg-slate-800 text-white font-medium text-[10px]">
                                    {aloc.componente.oferta.turma.codigo}
                                  </span>
                                  <span className="text-[10px] text-slate-500">
                                    {aloc.componente.oferta.turma.qtdAlunos}/
                                    {salaAtual.capacidade}
                                  </span>
                                </div>
                                <div className="text-slate-900 leading-snug">
                                  {aloc.componente.oferta.disciplina.nome}
                                </div>
                                {aloc.componente.oferta.professor && (
                                  <div className="text-[10px] text-slate-500 truncate">
                                    {aloc.componente.oferta.professor.nome}
                                  </div>
                                )}
                              </div>
                            ))
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* MODO 3: MAPA DIÁRIO */}
      {modoVisao === "MAPA" && (
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
            <div className="flex flex-wrap items-center gap-1">
              {DIAS_SEMANA.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setDiaMapaVisao(d.key)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    diaMapaVisao === d.key
                      ? "bg-blue-600 text-white"
                      : "bg-white border border-slate-200 text-slate-700"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5">
              <button
                type="button"
                onClick={() => setTurnoSalaVisao("MANHA")}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  turnoSalaVisao === "MANHA"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600"
                }`}
              >
                Manhã
              </button>
              <button
                type="button"
                onClick={() => setTurnoSalaVisao("NOITE")}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  turnoSalaVisao === "NOITE"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600"
                }`}
              >
                Noite
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-600 text-[11px] font-medium">
                  <th className="py-2.5 px-4 text-left border-r border-slate-200">
                    Sala
                  </th>
                  {slotsAtivosSala.map((s) => (
                    <th
                      key={s.inicio}
                      className="py-2.5 px-3 text-center border-r border-slate-200"
                    >
                      {s.inicio}–{s.fim}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {salas.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 px-4 border-r border-slate-200 bg-slate-50/50">
                      <span className="font-medium text-slate-900">
                        Sala {s.codigo}
                      </span>
                      <span className="text-[11px] text-slate-400 ml-1.5">
                        ({s.capacidade})
                      </span>
                    </td>
                    {slotsAtivosSala.map((slot) => {
                      const aloc = alocacoes.find(
                        (a) =>
                          a.salaId === s.id &&
                          a.diaSemana === diaMapaVisao &&
                          cobreSlot(
                            a.horaInicio,
                            a.horaFim,
                            slot.inicio,
                            slot.fim
                          )
                      );
                      return (
                        <td
                          key={slot.inicio}
                          className="p-1.5 border-r border-slate-200 text-center"
                        >
                          {aloc ? (
                            <div
                              onClick={() => abrirModalEdicao(aloc)}
                              className="p-1.5 rounded-md bg-blue-50/80 border border-blue-200 cursor-pointer hover:border-blue-400"
                            >
                              <div className="font-medium text-blue-900">
                                {aloc.componente.oferta.turma.codigo}
                              </div>
                              <div className="text-[11px] text-slate-700 truncate">
                                {aloc.componente.oferta.disciplina.nome}
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* MODAL 1: EDITAR ALOCAÇÃO */}
      {alocacaoEditando && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSalvarEdicaoAlocacao}
            className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-md w-full p-5 space-y-4"
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-medium text-blue-700">
                  {alocacaoEditando.componente.oferta.turma.codigo} •{" "}
                  {alocacaoEditando.componente.oferta.turma.qtdAlunos} alunos
                </span>
                <h3 className="text-sm font-semibold text-slate-900 mt-0.5">
                  {alocacaoEditando.componente.oferta.disciplina.nome}
                </h3>
                {alocacaoEditando.componente.oferta.professor && (
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Professor: {alocacaoEditando.componente.oferta.professor.nome}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setAlocacaoEditando(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Dia
                </label>
                <select
                  value={editDia}
                  onChange={(e) =>
                    setEditDia(e.target.value as AlocacaoItem["diaSemana"])
                  }
                  className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                >
                  <option value="SEGUNDA">Segunda</option>
                  <option value="TERCA">Terça</option>
                  <option value="QUARTA">Quarta</option>
                  <option value="QUINTA">Quinta</option>
                  <option value="SEXTA">Sexta</option>
                  <option value="SABADO">Sábado</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Início
                </label>
                <input
                  type="text"
                  value={editHoraInicio}
                  onChange={(e) => setEditHoraInicio(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Fim
                </label>
                <input
                  type="text"
                  value={editHoraFim}
                  onChange={(e) => setEditHoraFim(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>

            {editDia !== "SABADO" &&
              alocacaoEditando.componente.requerSalaFisica && (
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    Sala (mín.{" "}
                    {alocacaoEditando.componente.oferta.turma.qtdAlunos} lug.)
                  </label>
                  <select
                    value={editSalaId}
                    onChange={(e) => setEditSalaId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  >
                    <option value="">Sem sala</option>
                    {salas.map((s) => (
                      <option key={s.id} value={s.id}>
                        Sala {s.codigo} — {s.capacidade} lug.
                        {s.emManutencao ? " [Manutenção]" : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}

            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={forcarConflito}
                onChange={(e) => setForcarConflito(e.target.checked)}
              />
              Salvar mesmo com conflito
            </label>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleRemoverAlocacao(alocacaoEditando.id)}
                className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs cursor-pointer"
              >
                Desalocar
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAlocacaoEditando(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-medium text-xs cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs cursor-pointer"
                >
                  Salvar
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: ALOCAR PENDENTE */}
      {componenteAlocando && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSalvarNovaAlocacaoManual}
            className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-md w-full p-5 space-y-4"
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-medium text-amber-700">
                  {componenteAlocando.oferta.turma.codigo} •{" "}
                  {componenteAlocando.oferta.turma.qtdAlunos} alunos
                </span>
                <h3 className="text-sm font-semibold text-slate-900 mt-0.5">
                  {componenteAlocando.oferta.disciplina.nome}
                </h3>
                {componenteAlocando.oferta.professor && (
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Professor: {componenteAlocando.oferta.professor.nome}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setComponenteAlocando(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Dia
                </label>
                <select
                  value={novoDia}
                  onChange={(e) =>
                    setNovoDia(e.target.value as AlocacaoItem["diaSemana"])
                  }
                  className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                >
                  <option value="SEGUNDA">Segunda</option>
                  <option value="TERCA">Terça</option>
                  <option value="QUARTA">Quarta</option>
                  <option value="QUINTA">Quinta</option>
                  <option value="SEXTA">Sexta</option>
                  <option value="SABADO">Sábado</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Início
                </label>
                <input
                  type="text"
                  value={novoInicio}
                  onChange={(e) => setNovoInicio(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Fim
                </label>
                <input
                  type="text"
                  value={novoFim}
                  onChange={(e) => setNovoFim(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>

            {novoDia !== "SABADO" && componenteAlocando.requerSalaFisica && (
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Sala
                </label>
                <select
                  value={novaSalaId}
                  onChange={(e) => setNovaSalaId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                >
                  {salas.map((s) => (
                    <option key={s.id} value={s.id}>
                      Sala {s.codigo} — {s.capacidade} lug.
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setComponenteAlocando(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-medium text-xs cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs cursor-pointer"
              >
                Alocar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
