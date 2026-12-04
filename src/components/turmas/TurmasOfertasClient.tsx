"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  criarTurmaAction,
  atualizarTurmaAction,
  excluirTurmaAction,
  criarOfertaDisciplinaAction,
  atualizarOfertaDisciplinaAction,
  importarOfertasDaMatrizAction,
  excluirOfertaDisciplinaAction,
} from "@/app/actions/grade-actions";

interface CursoOption {
  id: string;
  codigo: string;
  nome: string;
  matrizes: {
    id: string;
    versao: string;
    periodos: {
      id: string;
      numero: number;
      nome: string;
      disciplinas: {
        disciplina: { id: string; codigo: string; nome: string };
      }[];
    }[];
  }[];
}

interface DisciplinaOption {
  id: string;
  codigo: string;
  nome: string;
  cargaHorariaTotal: number;
  qtdTempos: number;
}

interface ProfessorOption {
  id: string;
  nome: string;
  matricula: string | null;
  ativo: boolean;
}

interface TurmaCompleta {
  id: string;
  codigo: string;
  turno: "MANHA" | "NOITE";
  qtdAlunos: number;
  cursoId: string;
  periodoCurricularId: string | null;
  curso: { id: string; codigo: string; nome: string };
  periodoCurricular: {
    id: string;
    numero: number;
    nome: string;
    disciplinas: {
      disciplina: { id: string; codigo: string; nome: string };
    }[];
  } | null;
  ofertas: {
    id: string;
    modalidade: string;
    professorId: string | null;
    professor: { id: string; nome: string; matricula: string | null } | null;
    disciplina: {
      id: string;
      codigo: string;
      nome: string;
      cargaHorariaTotal: number;
      qtdTempos: number;
    };
    componentes: {
      id: string;
      tipo: "PRESENCIAL" | "REMOTO";
      blocosSemanais: number;
      requerSalaFisica: boolean;
      alocacoes: {
        id: string;
        diaSemana: string;
        horaInicio: string;
        horaFim: string;
        sala: { codigo: string } | null;
      }[];
    }[];
  }[];
}

const MODALIDADES = [
  { value: "PRESENCIAL", label: "Presencial" },
  { value: "HIBRIDA", label: "Híbrida (Sala + Sábado)" },
  { value: "DOL", label: "DOL (On-line)" },
  { value: "EAD", label: "EAD" },
  { value: "UBIQUA", label: "Ubíqua" },
  { value: "NOTAVEL_MESTRE", label: "Notável Mestre" },
] as const;

export default function TurmasOfertasClient({
  turmas,
  cursos,
  disciplinas,
  professores,
  turmaInicialId,
}: {
  turmas: TurmaCompleta[];
  cursos: CursoOption[];
  disciplinas: DisciplinaOption[];
  professores: ProfessorOption[];
  turmaInicialId?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [turmaSelecionadaId, setTurmaSelecionadaId] = useState<string>(
    turmaInicialId && turmas.some((t) => t.id === turmaInicialId)
      ? turmaInicialId
      : turmas[0]?.id ?? ""
  );
  const [filtroTurno, setFiltroTurno] = useState<"TODOS" | "MANHA" | "NOITE">(
    "TODOS"
  );
  const [feedback, setFeedback] = useState<{
    tipo: "ok" | "erro";
    msg: string;
  } | null>(null);

  // Toggles de formulários sob demanda
  const [mostrarNovaTurma, setMostrarNovaTurma] = useState(false);
  const [mostrarEditarTurma, setMostrarEditarTurma] = useState(false);
  const [mostrarNovaOferta, setMostrarNovaOferta] = useState(false);

  // Form Nova Turma
  const [novoCodigoTurma, setNovoCodigoTurma] = useState("");
  const [novoCursoId, setNovoCursoId] = useState(cursos[0]?.id ?? "");
  const [novoPeriodoCurricularId, setNovoPeriodoCurricularId] = useState("");
  const [novoTurno, setNovoTurno] = useState<"MANHA" | "NOITE">("NOITE");
  const [novaQtdAlunos, setNovaQtdAlunos] = useState(40);

  // Form Nova Oferta
  const [ofertaDiscId, setOfertaDiscId] = useState("");
  const [ofertaProfessorId, setOfertaProfessorId] = useState("");
  const [ofertaModalidade, setOfertaModalidade] = useState<
    "PRESENCIAL" | "HIBRIDA" | "DOL" | "EAD" | "UBIQUA" | "NOTAVEL_MESTRE"
  >("PRESENCIAL");
  const [blocosPresenciais, setBlocosPresenciais] = useState(2);
  const [blocosRemotos, setBlocosRemotos] = useState(1);

  const turmaAtual =
    turmas.find((t) => t.id === turmaSelecionadaId) ?? turmas[0] ?? null;

  const [editQtdAlunos, setEditQtdAlunos] = useState<number>(
    turmaAtual?.qtdAlunos ?? 40
  );
  const [editTurno, setEditTurno] = useState<"MANHA" | "NOITE">(
    turmaAtual?.turno ?? "NOITE"
  );

  const handleSelecionarTurma = (t: TurmaCompleta) => {
    setTurmaSelecionadaId(t.id);
    setEditQtdAlunos(t.qtdAlunos);
    setEditTurno(t.turno);
    setMostrarEditarTurma(false);
  };

  const cursoFormSelecionado = cursos.find((c) => c.id === novoCursoId);
  const periodosDoCursoForm =
    cursoFormSelecionado?.matrizes[0]?.periodos ?? [];

  const turmasFiltradas = turmas.filter((t) =>
    filtroTurno === "TODOS" ? true : t.turno === filtroTurno
  );

  const handleCriarTurma = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await criarTurmaAction({
        codigo: novoCodigoTurma,
        cursoId: novoCursoId,
        periodoCurricularId: novoPeriodoCurricularId || undefined,
        turno: novoTurno,
        qtdAlunos: Number(novaQtdAlunos),
      });
      if (!res.sucesso) {
        setFeedback({ tipo: "erro", msg: res.erro || "Erro ao criar turma." });
      } else {
        setFeedback({
          tipo: "ok",
          msg: `Turma ${novoCodigoTurma.toUpperCase()} criada.`,
        });
        setNovoCodigoTurma("");
        setMostrarNovaTurma(false);
        if (res.turmaId) setTurmaSelecionadaId(res.turmaId);
        router.refresh();
      }
    });
  };

  const handleSalvarDadosTurma = () => {
    if (!turmaAtual) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await atualizarTurmaAction({
        turmaId: turmaAtual.id,
        qtdAlunos: Number(editQtdAlunos),
        turno: editTurno,
      });
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Erro ao atualizar turma.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: `Turma ${turmaAtual.codigo} atualizada.`,
        });
        setMostrarEditarTurma(false);
        router.refresh();
      }
    });
  };

  const handleExcluirTurma = (id: string, codigo: string) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await excluirTurmaAction(id);
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Erro ao excluir turma.",
        });
      } else {
        setFeedback({ tipo: "ok", msg: `Turma ${codigo} removida.` });
        setMostrarEditarTurma(false);
        router.refresh();
      }
    });
  };

  const handleImportarDaMatriz = () => {
    if (!turmaAtual) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await importarOfertasDaMatrizAction(turmaAtual.id);
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Erro ao importar disciplinas.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: `${res.criadas} disciplina(s) importada(s) da matriz.`,
        });
        router.refresh();
      }
    });
  };

  const handleAdicionarOferta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!turmaAtual || !ofertaDiscId) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await criarOfertaDisciplinaAction({
        turmaId: turmaAtual.id,
        disciplinaId: ofertaDiscId,
        modalidade: ofertaModalidade,
        blocosPresenciais: Number(blocosPresenciais),
        blocosRemotos: Number(blocosRemotos),
        professorId: ofertaProfessorId || null,
      });
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Erro ao ofertar disciplina.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: "Disciplina adicionada à turma.",
        });
        setOfertaDiscId("");
        setOfertaProfessorId("");
        setMostrarNovaOferta(false);
        router.refresh();
      }
    });
  };

  const handleAtualizarProfessorOferta = (
    ofertaId: string,
    professorId: string
  ) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await atualizarOfertaDisciplinaAction({
        ofertaId,
        professorId: professorId || null,
      });
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Erro ao atualizar professor da oferta.",
        });
      } else {
        setFeedback({ tipo: "ok", msg: "Professor atualizado na oferta." });
        router.refresh();
      }
    });
  };

  const handleAtualizarTemposOferta = (
    ofertaId: string,
    tipo: "PRESENCIAL" | "REMOTO",
    qtdTempos: number
  ) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await atualizarOfertaDisciplinaAction({
        ofertaId,
        ...(tipo === "PRESENCIAL"
          ? { blocosPresenciais: qtdTempos }
          : { blocosRemotos: qtdTempos }),
      });
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Erro ao atualizar tempos da oferta.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: `Tempos atualizados para ${qtdTempos} ${qtdTempos === 1 ? "tempo" : "tempos"}.`,
        });
        router.refresh();
      }
    });
  };

  const handleExcluirOferta = (ofertaId: string) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await excluirOfertaDisciplinaAction(ofertaId);
      if (res.sucesso) {
        setFeedback({ tipo: "ok", msg: "Oferta removida." });
        router.refresh();
      }
    });
  };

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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Coluna Esquerda: Lista de Turmas + botão + Nova */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-900">
              Turmas ({turmasFiltradas.length})
            </h2>
            <button
              type="button"
              onClick={() => setMostrarNovaTurma((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
            >
              {mostrarNovaTurma ? "Fechar" : "+ Nova"}
            </button>
          </div>

          <div className="flex items-center gap-1">
            {(["TODOS", "MANHA", "NOITE"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFiltroTurno(f)}
                className={`flex-1 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                  filtroTurno === f
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {f === "TODOS" ? "Todas" : f === "MANHA" ? "Manhã" : "Noite"}
              </button>
            ))}
          </div>

          {mostrarNovaTurma && (
            <form
              onSubmit={handleCriarTurma}
              className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5"
            >
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Código (CC-8NA)"
                  value={novoCodigoTurma}
                  onChange={(e) => setNovoCodigoTurma(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs uppercase"
                />
                <input
                  type="number"
                  required
                  min={1}
                  max={200}
                  placeholder="Alunos"
                  value={novaQtdAlunos}
                  onChange={(e) => setNovaQtdAlunos(Number(e.target.value))}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>

              <select
                required
                value={novoCursoId}
                onChange={(e) => {
                  setNovoCursoId(e.target.value);
                  setNovoPeriodoCurricularId("");
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              >
                {cursos.map((c) => (
                  <option key={c.id} value={c.id}>
                    [{c.codigo}] {c.nome}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={novoPeriodoCurricularId}
                  onChange={(e) => setNovoPeriodoCurricularId(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                >
                  <option value="">Sem período</option>
                  {periodosDoCursoForm.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.numero}º Período
                    </option>
                  ))}
                </select>

                <select
                  value={novoTurno}
                  onChange={(e) =>
                    setNovoTurno(e.target.value as "MANHA" | "NOITE")
                  }
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                >
                  <option value="MANHA">Manhã</option>
                  <option value="NOITE">Noite</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs cursor-pointer"
              >
                {isPending ? "Salvando..." : "Criar Turma"}
              </button>
            </form>
          )}

          <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-0.5">
            {turmasFiltradas.map((t) => {
              const selecionada = t.id === turmaAtual?.id;
              return (
                <div
                  key={t.id}
                  onClick={() => handleSelecionarTurma(t)}
                  className={`px-3 py-2.5 rounded-lg border cursor-pointer transition-colors ${
                    selecionada
                      ? "bg-blue-50/80 border-blue-400"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-slate-900">
                        {t.codigo}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                          t.turno === "MANHA"
                            ? "bg-amber-50 text-amber-800"
                            : "bg-indigo-50 text-indigo-800"
                        }`}
                      >
                        {t.turno === "MANHA" ? "Manhã" : "Noite"}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500">
                      {t.qtdAlunos} al. • {t.ofertas.length} disc.
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {t.curso.nome}
                    {t.periodoCurricular
                      ? ` • ${t.periodoCurricular.numero}º Per.`
                      : ""}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Coluna Direita: Turma Selecionada e Ofertas */}
        <div className="lg:col-span-8 space-y-4">
          {turmaAtual ? (
            <>
              <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-blue-600 text-white font-medium text-xs">
                        {turmaAtual.codigo}
                      </span>
                      <h2 className="text-sm font-semibold text-slate-900">
                        {turmaAtual.curso.nome}
                      </h2>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {turmaAtual.turno === "MANHA" ? "Manhã" : "Noite"} •{" "}
                      {turmaAtual.qtdAlunos} alunos
                      {turmaAtual.periodoCurricular
                        ? ` • ${turmaAtual.periodoCurricular.numero}º Período`
                        : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMostrarNovaOferta((v) => !v);
                        setMostrarEditarTurma(false);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs cursor-pointer"
                    >
                      {mostrarNovaOferta ? "Fechar" : "+ Ofertar"}
                    </button>

                    {turmaAtual.periodoCurricular && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={handleImportarDaMatriz}
                        className="px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-medium text-xs cursor-pointer"
                      >
                        Importar Matriz
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setMostrarEditarTurma((v) => !v);
                        setMostrarNovaOferta(false);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs cursor-pointer"
                    >
                      Editar
                    </button>

                    <Link
                      href={`/grade?turma=${turmaAtual.codigo}`}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs"
                    >
                      Ver Grade →
                    </Link>
                  </div>
                </div>

                {/* Edição rápida sob demanda */}
                {mostrarEditarTurma && (
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-end justify-between gap-3">
                    <div className="flex flex-wrap items-end gap-2.5">
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Alunos
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={200}
                          value={editQtdAlunos}
                          onChange={(e) =>
                            setEditQtdAlunos(Number(e.target.value))
                          }
                          className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Turno
                        </label>
                        <select
                          value={editTurno}
                          onChange={(e) =>
                            setEditTurno(e.target.value as "MANHA" | "NOITE")
                          }
                          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                        >
                          <option value="MANHA">Manhã</option>
                          <option value="NOITE">Noite</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={handleSalvarDadosTurma}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs cursor-pointer"
                      >
                        Salvar
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleExcluirTurma(turmaAtual.id, turmaAtual.codigo)
                      }
                      className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-medium text-xs cursor-pointer"
                    >
                      Excluir Turma
                    </button>
                  </div>
                )}

                {/* Formulário de Nova Oferta sob demanda */}
                {mostrarNovaOferta && (
                  <form
                    onSubmit={handleAdicionarOferta}
                    className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                  >
                    <div className="sm:col-span-4">
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Disciplina
                      </label>
                      <select
                        required
                        value={ofertaDiscId}
                        onChange={(e) => {
                          const id = e.target.value;
                          setOfertaDiscId(id);
                          const d = disciplinas.find((x) => x.id === id);
                          if (d) {
                            const t = Math.min(3, Math.max(1, d.qtdTempos || 2));
                            setBlocosPresenciais(t);
                            setBlocosRemotos(t);
                          }
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      >
                        <option value="">Selecione...</option>
                        {disciplinas.map((d) => (
                          <option key={d.id} value={d.id}>
                            [{d.codigo}] {d.nome} ({d.qtdTempos}t)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Professor
                      </label>
                      <select
                        value={ofertaProfessorId}
                        onChange={(e) => setOfertaProfessorId(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      >
                        <option value="">Sem professor</option>
                        {professores
                          .filter((p) => p.ativo)
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.nome}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Modalidade
                      </label>
                      <select
                        value={ofertaModalidade}
                        onChange={(e) =>
                          setOfertaModalidade(
                            e.target.value as typeof ofertaModalidade
                          )
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      >
                        {MODALIDADES.map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {(ofertaModalidade === "PRESENCIAL" ||
                      ofertaModalidade === "NOTAVEL_MESTRE" ||
                      ofertaModalidade === "HIBRIDA") && (
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] text-slate-500 mb-1">
                          {ofertaModalidade === "HIBRIDA"
                            ? "Tempos Pres."
                            : "Tempos"}
                        </label>
                        <select
                          value={blocosPresenciais}
                          onChange={(e) =>
                            setBlocosPresenciais(Number(e.target.value))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        >
                          <option value={1}>1 tempo</option>
                          <option value={2}>2 tempos</option>
                          <option value={3}>3 tempos</option>
                        </select>
                      </div>
                    )}

                    {(ofertaModalidade === "HIBRIDA" ||
                      ofertaModalidade === "DOL" ||
                      ofertaModalidade === "EAD" ||
                      ofertaModalidade === "UBIQUA") && (
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] text-slate-500 mb-1">
                          {ofertaModalidade === "HIBRIDA"
                            ? "Tempos Rem."
                            : "Tempos"}
                        </label>
                        <select
                          value={blocosRemotos}
                          onChange={(e) =>
                            setBlocosRemotos(Number(e.target.value))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        >
                          <option value={1}>1 tempo</option>
                          <option value={2}>2 tempos</option>
                          <option value={3}>3 tempos</option>
                        </select>
                      </div>
                    )}

                    <div className="sm:col-span-1">
                      <button
                        type="submit"
                        disabled={isPending}
                        className="w-full py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs cursor-pointer"
                      >
                        + Add
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Tabela enxuta de ofertas */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200">
                  <h3 className="text-xs font-medium text-slate-700">
                    Disciplinas Ofertadas ({turmaAtual.ofertas.length})
                  </h3>
                </div>

                {turmaAtual.ofertas.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    Nenhuma disciplina ofertada nesta turma.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-medium text-slate-500">
                          <th className="py-2.5 px-4">Disciplina</th>
                          <th className="py-2.5 px-4">Professor</th>
                          <th className="py-2.5 px-4">Modalidade</th>
                          <th className="py-2.5 px-4">Tempos</th>
                          <th className="py-2.5 px-4">Alocação</th>
                          <th className="py-2.5 px-4 text-right">Ação</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {turmaAtual.ofertas.map((of) => (
                          <tr key={of.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4">
                              <span className="font-medium text-blue-700 mr-1.5">
                                {of.disciplina.codigo}
                              </span>
                              <span className="text-slate-900">
                                {of.disciplina.nome}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <select
                                value={of.professorId ?? ""}
                                disabled={isPending}
                                onChange={(e) =>
                                  handleAtualizarProfessorOferta(
                                    of.id,
                                    e.target.value
                                  )
                                }
                                className="max-w-[170px] rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] text-slate-700 cursor-pointer"
                              >
                                <option value="">Sem professor</option>
                                {professores.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.nome}
                                    {!p.ativo ? " [Inativo]" : ""}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-block px-2 py-0.5 rounded font-medium text-[10px] uppercase ${
                                  of.modalidade === "PRESENCIAL"
                                    ? "bg-blue-50 text-blue-700"
                                    : of.modalidade === "HIBRIDA"
                                    ? "bg-purple-50 text-purple-700"
                                    : "bg-teal-50 text-teal-700"
                                }`}
                              >
                                {of.modalidade}
                              </span>
                            </td>
                            <td className="py-3 px-4 space-y-1">
                              {of.componentes.map((comp) => (
                                <div
                                  key={comp.id}
                                  className="flex items-center gap-1"
                                >
                                  {of.componentes.length > 1 && (
                                    <span className="text-[10px] text-slate-400">
                                      {comp.tipo === "PRESENCIAL"
                                        ? "Pres:"
                                        : "Rem:"}
                                    </span>
                                  )}
                                  <select
                                    value={Math.min(
                                      3,
                                      Math.max(1, comp.blocosSemanais)
                                    )}
                                    disabled={isPending}
                                    onChange={(e) =>
                                      handleAtualizarTemposOferta(
                                        of.id,
                                        comp.tipo,
                                        Number(e.target.value)
                                      )
                                    }
                                    className="rounded-md border border-slate-300 bg-white px-1.5 py-0.5 text-[11px] text-slate-700 cursor-pointer"
                                  >
                                    <option value={1}>1 tempo</option>
                                    <option value={2}>2 tempos</option>
                                    <option value={3}>3 tempos</option>
                                  </select>
                                </div>
                              ))}
                            </td>
                            <td className="py-3 px-4 space-y-0.5">
                              {of.componentes.map((comp) => {
                                const aloc = comp.alocacoes[0];
                                return aloc ? (
                                  <div
                                    key={comp.id}
                                    className="text-[11px] text-emerald-700"
                                  >
                                    {aloc.diaSemana.slice(0, 3)} {aloc.horaInicio} •{" "}
                                    {aloc.sala
                                      ? `Sala ${aloc.sala.codigo}`
                                      : "Online"}
                                  </div>
                                ) : (
                                  <div
                                    key={comp.id}
                                    className="text-[11px] text-amber-600"
                                  >
                                    Pendente ({comp.blocosSemanais}{" "}
                                    {comp.blocosSemanais === 1
                                      ? "tempo"
                                      : "tempos"}
                                    )
                                  </div>
                                );
                              })}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => handleExcluirOferta(of.id)}
                                className="text-slate-400 hover:text-red-600 text-[11px] cursor-pointer"
                              >
                                Remover
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
              Nenhuma turma selecionada.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
