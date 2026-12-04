"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  criarCursoAction,
  excluirCursoAction,
  criarMatrizCurricularAction,
  criarDisciplinaAction,
  atualizarDisciplinaAction,
  vincularDisciplinaMatrizAction,
  desvincularDisciplinaMatrizAction,
} from "@/app/actions/grade-actions";

interface CursoItem {
  id: string;
  codigo: string;
  nome: string;
  ativo: boolean;
  _count: { turmas: number };
  matrizes: {
    id: string;
    nome: string;
    versao: string;
    ativa: boolean;
    periodos: {
      id: string;
      numero: number;
      nome: string;
      disciplinas: {
        id: string;
        obrigatoria: boolean;
        disciplina: {
          id: string;
          codigo: string;
          nome: string;
          cargaHorariaTotal: number;
          qtdTempos: number;
        };
      }[];
    }[];
  }[];
}

interface DisciplinaCatalogoItem {
  id: string;
  codigo: string;
  nome: string;
  cargaHorariaTotal: number;
  qtdTempos: number;
  matrizes: {
    id: string;
    periodoCurricular: {
      numero: number;
      matriz: {
        versao: string;
        curso: { codigo: string; nome: string };
      };
    };
  }[];
}

export default function CursosMatrizesClient({
  cursos,
  disciplinas,
}: {
  cursos: CursoItem[];
  disciplinas: DisciplinaCatalogoItem[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [cursoSelecionadoId, setCursoSelecionadoId] = useState<string>(
    cursos[0]?.id ?? ""
  );
  const [abaAtiva, setAbaAtiva] = useState<"MATRIZ" | "CATALOGO">("MATRIZ");
  const [feedback, setFeedback] = useState<{
    tipo: "ok" | "erro";
    msg: string;
  } | null>(null);

  // Controles de formulários sob demanda
  const [mostrarFormCurso, setMostrarFormCurso] = useState(false);
  const [mostrarFormMatriz, setMostrarFormMatriz] = useState(false);
  const [mostrarFormVinculo, setMostrarFormVinculo] = useState(false);
  const [mostrarFormDisciplina, setMostrarFormDisciplina] = useState(false);

  // Forms Curso
  const [novoCursoCodigo, setNovoCursoCodigo] = useState("");
  const [novoCursoNome, setNovoCursoNome] = useState("");

  // Form Matriz
  const [novaMatrizNome, setNovaMatrizNome] = useState("");
  const [novaMatrizVersao, setNovaMatrizVersao] = useState("2026.1");
  const [novaMatrizPeriodos, setNovaMatrizPeriodos] = useState(8);

  // Form Disciplina
  const [discCodigo, setDiscCodigo] = useState("");
  const [discNome, setDiscNome] = useState("");
  const [discCH, setDiscCH] = useState(80);
  const [discTempos, setDiscTempos] = useState(2);

  // Form Vínculo Disciplina -> Período da Matriz
  const [periodoAlvoId, setPeriodoAlvoId] = useState("");
  const [disciplinaAlvoId, setDisciplinaAlvoId] = useState("");

  const cursoAtual =
    cursos.find((c) => c.id === cursoSelecionadoId) ?? cursos[0] ?? null;
  const matrizAtual = cursoAtual?.matrizes[0] ?? null;

  const handleCriarCurso = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await criarCursoAction({
        codigo: novoCursoCodigo,
        nome: novoCursoNome,
      });
      if (!res.sucesso) {
        setFeedback({ tipo: "erro", msg: res.erro || "Erro ao criar curso." });
      } else {
        setFeedback({
          tipo: "ok",
          msg: `Curso ${novoCursoCodigo.toUpperCase()} cadastrado.`,
        });
        setNovoCursoCodigo("");
        setNovoCursoNome("");
        setMostrarFormCurso(false);
        if (res.cursoId) setCursoSelecionadoId(res.cursoId);
        router.refresh();
      }
    });
  };

  const handleCriarMatriz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cursoAtual) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await criarMatrizCurricularAction({
        cursoId: cursoAtual.id,
        nome: novaMatrizNome || `Matriz ${cursoAtual.nome}`,
        versao: novaMatrizVersao,
        qtdPeriodos: Number(novaMatrizPeriodos),
      });
      if (!res.sucesso) {
        setFeedback({ tipo: "erro", msg: res.erro || "Erro ao criar matriz." });
      } else {
        setFeedback({
          tipo: "ok",
          msg: `Matriz ${novaMatrizVersao} criada.`,
        });
        setNovaMatrizNome("");
        setMostrarFormMatriz(false);
        router.refresh();
      }
    });
  };

  const handleCriarDisciplina = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await criarDisciplinaAction({
        codigo: discCodigo,
        nome: discNome,
        cargaHorariaTotal: Number(discCH),
        qtdTempos: Number(discTempos),
      });
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Erro ao criar disciplina.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: `Disciplina "${discNome}" cadastrada (${discTempos} tempo${discTempos > 1 ? "s" : ""}).`,
        });
        setDiscCodigo("");
        setDiscNome("");
        setDiscTempos(2);
        setMostrarFormDisciplina(false);
        router.refresh();
      }
    });
  };

  const handleAlterarTemposDisciplina = (
    disciplinaId: string,
    qtdTempos: number
  ) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await atualizarDisciplinaAction({
        disciplinaId,
        qtdTempos,
      });
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Erro ao atualizar tempos da disciplina.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: res.message || "Tempos da disciplina atualizados.",
        });
        router.refresh();
      }
    });
  };

  const handleVincularDisciplina = (e: React.FormEvent) => {
    e.preventDefault();
    if (!periodoAlvoId || !disciplinaAlvoId) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await vincularDisciplinaMatrizAction({
        periodoCurricularId: periodoAlvoId,
        disciplinaId: disciplinaAlvoId,
        obrigatoria: true,
      });
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Erro ao vincular disciplina.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: "Disciplina vinculada ao período.",
        });
        setDisciplinaAlvoId("");
        router.refresh();
      }
    });
  };

  const handleDesvincular = (vinculoId: string) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await desvincularDisciplinaMatrizAction(vinculoId);
      if (res.sucesso) {
        setFeedback({ tipo: "ok", msg: "Vínculo removido." });
        router.refresh();
      }
    });
  };

  const handleExcluirCurso = (cursoId: string, nome: string) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await excluirCursoAction(cursoId);
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || `Não foi possível excluir ${nome}.`,
        });
      } else {
        setFeedback({ tipo: "ok", msg: `Curso ${nome} removido.` });
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-5">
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

      {/* Abas enxutas */}
      <nav className="flex items-center gap-1 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setAbaAtiva("MATRIZ")}
          className={`px-4 py-2.5 text-xs font-medium border-b-2 -mb-px transition-colors cursor-pointer ${
            abaAtiva === "MATRIZ"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Matrizes por Curso
        </button>
        <button
          type="button"
          onClick={() => setAbaAtiva("CATALOGO")}
          className={`px-4 py-2.5 text-xs font-medium border-b-2 -mb-px transition-colors cursor-pointer flex items-center gap-1.5 ${
            abaAtiva === "CATALOGO"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <span>Catálogo de Disciplinas</span>
          <span className="px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600 text-[10px]">
            {disciplinas.length}
          </span>
        </button>
      </nav>

      {abaAtiva === "MATRIZ" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Coluna Esquerda: Lista enxuta de Cursos */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-slate-900">
                Cursos ({cursos.length})
              </h2>
              <button
                type="button"
                onClick={() => setMostrarFormCurso((v) => !v)}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
              >
                {mostrarFormCurso ? "Fechar" : "+ Novo"}
              </button>
            </div>

            {mostrarFormCurso && (
              <form
                onSubmit={handleCriarCurso}
                className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5"
              >
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Sigla (SI)"
                    value={novoCursoCodigo}
                    onChange={(e) => setNovoCursoCodigo(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Nome do curso"
                    value={novoCursoNome}
                    onChange={(e) => setNovoCursoNome(e.target.value)}
                    className="col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs cursor-pointer"
                >
                  {isPending ? "Salvando..." : "Salvar Curso"}
                </button>
              </form>
            )}

            <div className="space-y-1.5">
              {cursos.map((c) => {
                const ativo = c.id === cursoAtual?.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => setCursoSelecionadoId(c.id)}
                    className={`px-3 py-2.5 rounded-lg border cursor-pointer transition-colors flex items-center justify-between ${
                      ativo
                        ? "bg-blue-50/80 border-blue-400"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 text-white font-medium text-[10px]">
                          {c.codigo}
                        </span>
                        <span className="text-xs text-slate-900 truncate">
                          {c.nome}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {c._count.turmas} turma(s)
                      </div>
                    </div>
                    {c._count.turmas === 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleExcluirCurso(c.id, c.nome);
                        }}
                        className="text-[11px] text-red-600 hover:underline ml-2 shrink-0 cursor-pointer"
                      >
                        Excluir
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Coluna Direita: Matriz e Períodos */}
          <div className="lg:col-span-8 space-y-4">
            {cursoAtual ? (
              <>
                <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        {matrizAtual
                          ? `${matrizAtual.nome} (${matrizAtual.versao})`
                          : `${cursoAtual.nome} — Sem matriz`}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {matrizAtual && (
                        <button
                          type="button"
                          onClick={() => {
                            setMostrarFormVinculo((v) => !v);
                            setMostrarFormMatriz(false);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs cursor-pointer"
                        >
                          {mostrarFormVinculo
                            ? "Fechar Vínculo"
                            : "+ Vincular Disciplina"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setMostrarFormMatriz((v) => !v);
                          setMostrarFormVinculo(false);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs cursor-pointer"
                      >
                        {mostrarFormMatriz ? "Fechar" : "+ Nova Matriz"}
                      </button>
                    </div>
                  </div>

                  {mostrarFormMatriz && (
                    <form
                      onSubmit={handleCriarMatriz}
                      className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end"
                    >
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Nome
                        </label>
                        <input
                          type="text"
                          placeholder={`Matriz ${cursoAtual.codigo}`}
                          value={novaMatrizNome}
                          onChange={(e) => setNovaMatrizNome(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Versão / Períodos
                        </label>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            required
                            value={novaMatrizVersao}
                            onChange={(e) =>
                              setNovaMatrizVersao(e.target.value)
                            }
                            className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                          />
                          <input
                            type="number"
                            min={1}
                            max={12}
                            value={novaMatrizPeriodos}
                            onChange={(e) =>
                              setNovaMatrizPeriodos(Number(e.target.value))
                            }
                            className="w-14 rounded-lg border border-slate-300 px-2 py-1.5 text-xs text-center"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        disabled={isPending}
                        className="py-1.5 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs cursor-pointer"
                      >
                        Criar Matriz
                      </button>
                    </form>
                  )}

                  {mostrarFormVinculo && matrizAtual && (
                    <form
                      onSubmit={handleVincularDisciplina}
                      className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-end gap-2.5"
                    >
                      <div className="w-full sm:w-40">
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Período
                        </label>
                        <select
                          required
                          value={periodoAlvoId}
                          onChange={(e) => setPeriodoAlvoId(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="">Selecione...</option>
                          {matrizAtual.periodos.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.numero}º Período
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex-1 w-full">
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Disciplina
                        </label>
                        <select
                          required
                          value={disciplinaAlvoId}
                          onChange={(e) => setDisciplinaAlvoId(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="">Selecione...</option>
                          {disciplinas.map((d) => (
                            <option key={d.id} value={d.id}>
                              [{d.codigo}] {d.nome} ({d.cargaHorariaTotal}h •{" "}
                              {d.qtdTempos}t)
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="submit"
                        disabled={isPending}
                        className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs shrink-0 cursor-pointer"
                      >
                        Vincular
                      </button>
                    </form>
                  )}
                </div>

                {matrizAtual ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {matrizAtual.periodos.map((p) => (
                      <div
                        key={p.id}
                        className="bg-white rounded-xl border border-slate-200 p-3.5"
                      >
                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                          <span className="font-medium text-xs text-slate-900">
                            {p.numero}º Período
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {p.disciplinas.length} disc.
                          </span>
                        </div>

                        {p.disciplinas.length === 0 ? (
                          <p className="text-[11px] text-slate-400 py-1">
                            Sem disciplinas vinculadas
                          </p>
                        ) : (
                          <ul className="space-y-1.5">
                            {p.disciplinas.map((dm) => (
                              <li
                                key={dm.id}
                                className="flex items-center justify-between gap-2 py-1 text-xs"
                              >
                                <div className="truncate flex items-center gap-1.5">
                                  <span className="font-medium text-blue-700">
                                    {dm.disciplina.codigo}
                                  </span>
                                  <span className="text-slate-800 truncate">
                                    {dm.disciplina.nome}
                                  </span>
                                  <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 text-[10px] shrink-0">
                                    {dm.disciplina.qtdTempos}{" "}
                                    {dm.disciplina.qtdTempos === 1
                                      ? "tempo"
                                      : "tempos"}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDesvincular(dm.id)}
                                  className="text-[11px] text-slate-400 hover:text-red-600 shrink-0 cursor-pointer"
                                  title="Remover vínculo"
                                >
                                  ✕
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
                    Clique em &ldquo;+ Nova Matriz&rdquo; acima para estruturar os períodos deste curso.
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
                Selecione um curso à esquerda.
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ABA 2: CATÁLOGO DE DISCIPLINAS */
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-900">
              Disciplinas ({disciplinas.length})
            </h2>
            <button
              type="button"
              onClick={() => setMostrarFormDisciplina((v) => !v)}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs cursor-pointer"
            >
              {mostrarFormDisciplina ? "Fechar" : "+ Nova Disciplina"}
            </button>
          </div>

          {mostrarFormDisciplina && (
            <form
              onSubmit={handleCriarDisciplina}
              className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-end gap-2.5"
            >
              <div className="w-full sm:w-36">
                <label className="block text-[11px] text-slate-500 mb-1">
                  Código
                </label>
                <input
                  type="text"
                  required
                  placeholder="COMP-IA01"
                  value={discCodigo}
                  onChange={(e) => setDiscCodigo(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div className="flex-1 w-full">
                <label className="block text-[11px] text-slate-500 mb-1">
                  Nome da Disciplina
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Aprendizado de Máquina"
                  value={discNome}
                  onChange={(e) => setDiscNome(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div className="w-full sm:w-28">
                <label className="block text-[11px] text-slate-500 mb-1">
                  Carga Horária
                </label>
                <input
                  type="number"
                  required
                  min={20}
                  max={200}
                  value={discCH}
                  onChange={(e) => setDiscCH(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div className="w-full sm:w-32">
                <label className="block text-[11px] text-slate-500 mb-1">
                  Tempos (aula)
                </label>
                <select
                  value={discTempos}
                  onChange={(e) => setDiscTempos(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value={1}>1 tempo</option>
                  <option value={2}>2 tempos</option>
                  <option value={3}>3 tempos</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={isPending}
                className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs shrink-0 cursor-pointer"
              >
                Salvar
              </button>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-medium text-slate-500">
                  <th className="py-2.5 px-4">Código</th>
                  <th className="py-2.5 px-4">Disciplina</th>
                  <th className="py-2.5 px-4">CH</th>
                  <th className="py-2.5 px-4">Tempos</th>
                  <th className="py-2.5 px-4">Cursos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {disciplinas.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-medium text-blue-700">
                      {d.codigo}
                    </td>
                    <td className="py-2.5 px-4 text-slate-900">{d.nome}</td>
                    <td className="py-2.5 px-4 text-slate-500">
                      {d.cargaHorariaTotal}h
                    </td>
                    <td className="py-2.5 px-4">
                      <select
                        value={d.qtdTempos}
                        disabled={isPending}
                        onChange={(e) =>
                          handleAlterarTemposDisciplina(
                            d.id,
                            Number(e.target.value)
                          )
                        }
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] text-slate-700 cursor-pointer"
                      >
                        <option value={1}>1 tempo</option>
                        <option value={2}>2 tempos</option>
                        <option value={3}>3 tempos</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {d.matrizes.length === 0 ? (
                          <span className="text-slate-400">—</span>
                        ) : (
                          d.matrizes.map((m) => (
                            <span
                              key={m.id}
                              className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px]"
                            >
                              {m.periodoCurricular.matriz.curso.codigo} (
                              {m.periodoCurricular.numero}º)
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
