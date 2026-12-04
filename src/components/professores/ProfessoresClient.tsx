"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  criarProfessorAction,
  atualizarProfessorAction,
  alternarStatusProfessorAction,
  excluirProfessorAction,
  adicionarRestricaoProfessorAction,
  removerRestricaoProfessorAction,
} from "@/app/actions/grade-actions";

type DiaSemanaType =
  | "SEGUNDA"
  | "TERCA"
  | "QUARTA"
  | "QUINTA"
  | "SEXTA"
  | "SABADO";

interface ProfessorItem {
  id: string;
  nome: string;
  matricula: string | null;
  email: string | null;
  ativo: boolean;
  disponibilidades: {
    id: string;
    diaSemana: DiaSemanaType;
    horaInicio: string;
    horaFim: string;
    disponivel: boolean;
    motivo: string | null;
  }[];
  ofertas: {
    id: string;
    modalidade: string;
    turma: {
      id: string;
      codigo: string;
      turno: "MANHA" | "NOITE";
    };
    disciplina: {
      id: string;
      codigo: string;
      nome: string;
      qtdTempos: number;
    };
    componentes: {
      id: string;
      tipo: "PRESENCIAL" | "REMOTO";
      qtdBlocos: number;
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

const DIAS_OPCOES: { value: DiaSemanaType; label: string }[] = [
  { value: "SEGUNDA", label: "Segunda" },
  { value: "TERCA", label: "Terça" },
  { value: "QUARTA", label: "Quarta" },
  { value: "QUINTA", label: "Quinta" },
  { value: "SEXTA", label: "Sexta" },
  { value: "SABADO", label: "Sábado" },
];

export default function ProfessoresClient({
  professores,
}: {
  professores: ProfessorItem[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [professorSelecionadoId, setProfessorSelecionadoId] = useState<string>(
    professores[0]?.id ?? ""
  );
  const [busca, setBusca] = useState("");
  const [feedback, setFeedback] = useState<{
    tipo: "ok" | "erro";
    msg: string;
  } | null>(null);

  const [mostrarNovoProf, setMostrarNovoProf] = useState(false);
  const [mostrarEditarProf, setMostrarEditarProf] = useState(false);
  const [mostrarNovaRestricao, setMostrarNovaRestricao] = useState(false);

  // Form Novo Professor
  const [novoNome, setNovoNome] = useState("");
  const [novaMatricula, setNovaMatricula] = useState("");
  const [novoEmail, setNovoEmail] = useState("");

  // Form Editar Professor
  const professorAtual =
    professores.find((p) => p.id === professorSelecionadoId) ??
    professores[0] ??
    null;

  const [editNome, setEditNome] = useState(professorAtual?.nome ?? "");
  const [editMatricula, setEditMatricula] = useState(
    professorAtual?.matricula ?? ""
  );
  const [editEmail, setEditEmail] = useState(professorAtual?.email ?? "");

  // Form Restrição
  const [restDia, setRestDia] = useState<DiaSemanaType>("SEXTA");
  const [restInicio, setRestInicio] = useState("18:30");
  const [restFim, setRestFim] = useState("21:50");
  const [restMotivo, setRestMotivo] = useState("");

  const professoresFiltrados = professores.filter((p) => {
    if (!busca.trim()) return true;
    const q = busca.toLowerCase();
    return (
      p.nome.toLowerCase().includes(q) ||
      (p.matricula && p.matricula.toLowerCase().includes(q)) ||
      (p.email && p.email.toLowerCase().includes(q))
    );
  });

  const handleSelecionarProfessor = (p: ProfessorItem) => {
    setProfessorSelecionadoId(p.id);
    setEditNome(p.nome);
    setEditMatricula(p.matricula ?? "");
    setEditEmail(p.email ?? "");
    setMostrarEditarProf(false);
  };

  const handleCriarProfessor = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await criarProfessorAction({
        nome: novoNome,
        matricula: novaMatricula,
        email: novoEmail,
      });
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Erro ao cadastrar professor.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: `Professor "${novoNome}" cadastrado.`,
        });
        setNovoNome("");
        setNovaMatricula("");
        setNovoEmail("");
        setMostrarNovoProf(false);
        if (res.professorId) setProfessorSelecionadoId(res.professorId);
        router.refresh();
      }
    });
  };

  const handleSalvarEdicao = (e: React.FormEvent) => {
    e.preventDefault();
    if (!professorAtual) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await atualizarProfessorAction({
        professorId: professorAtual.id,
        nome: editNome,
        matricula: editMatricula,
        email: editEmail,
      });
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Erro ao atualizar dados do professor.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: `Professor "${editNome}" atualizado.`,
        });
        setMostrarEditarProf(false);
        router.refresh();
      }
    });
  };

  const handleAlternarStatus = (prof: ProfessorItem) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await alternarStatusProfessorAction(prof.id, !prof.ativo);
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Erro ao alterar status.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: !prof.ativo
            ? `${prof.nome} reativado.`
            : `${prof.nome} marcado como inativo.`,
        });
        router.refresh();
      }
    });
  };

  const handleExcluirProfessor = (prof: ProfessorItem) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await excluirProfessorAction(prof.id);
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Não foi possível excluir o professor.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: `Professor ${prof.nome} removido.`,
        });
        setMostrarEditarProf(false);
        router.refresh();
      }
    });
  };

  const handleAdicionarRestricao = (e: React.FormEvent) => {
    e.preventDefault();
    if (!professorAtual) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await adicionarRestricaoProfessorAction({
        professorId: professorAtual.id,
        diaSemana: restDia,
        horaInicio: restInicio,
        horaFim: restFim,
        motivo: restMotivo || "Indisponível",
      });
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Erro ao registrar restrição.",
        });
      } else {
        setFeedback({
          tipo: "ok",
          msg: `Restrição adicionada para ${professorAtual.nome}.`,
        });
        setRestMotivo("");
        setMostrarNovaRestricao(false);
        router.refresh();
      }
    });
  };

  const handleRemoverRestricao = (id: string) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await removerRestricaoProfessorAction(id);
      if (res.sucesso) {
        setFeedback({ tipo: "ok", msg: "Restrição removida." });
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
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-500 hover:text-slate-800 px-1.5 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Coluna Esquerda: Lista de Professores + Cadastro */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-900">
              Professores ({professoresFiltrados.length})
            </h2>
            <button
              type="button"
              onClick={() => setMostrarNovoProf((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
            >
              {mostrarNovoProf ? "Fechar" : "+ Novo"}
            </button>
          </div>

          {mostrarNovoProf && (
            <form
              onSubmit={handleCriarProfessor}
              className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5"
            >
              <input
                type="text"
                required
                placeholder="Nome completo (ex: Prof. João Silva)"
                value={novoNome}
                onChange={(e) => setNovoNome(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Matrícula (opcional)"
                  value={novaMatricula}
                  onChange={(e) => setNovaMatricula(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="email"
                  placeholder="E-mail (opcional)"
                  value={novoEmail}
                  onChange={(e) => setNovoEmail(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={isPending}
                className="w-full py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs cursor-pointer"
              >
                {isPending ? "Salvando..." : "Salvar Professor"}
              </button>
            </form>
          )}

          <input
            type="text"
            placeholder="Buscar por nome, matrícula ou e-mail..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-400"
          />

          <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-0.5">
            {professoresFiltrados.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">
                Nenhum professor cadastrado.
              </p>
            ) : (
              professoresFiltrados.map((p) => {
                const selecionado = p.id === professorAtual?.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => handleSelecionarProfessor(p)}
                    className={`px-3 py-2.5 rounded-lg border cursor-pointer transition-colors ${
                      selecionado
                        ? "bg-blue-50/80 border-blue-400"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-xs text-slate-900 truncate">
                        {p.nome}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-medium shrink-0 ${
                          p.ativo
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {p.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                      {p.matricula ? `${p.matricula} • ` : ""}
                      {p.ofertas.length} disciplina(s) •{" "}
                      {p.disponibilidades.length} restrição(ões)
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Coluna Direita: Detalhes, Restrições e Disciplinas Vinculadas */}
        <div className="lg:col-span-8 space-y-4">
          {professorAtual ? (
            <>
              <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-semibold text-slate-900">
                        {professorAtual.nome}
                      </h2>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                          professorAtual.ativo
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {professorAtual.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {professorAtual.matricula
                        ? `Matrícula: ${professorAtual.matricula}`
                        : "Sem matrícula"}{" "}
                      • {professorAtual.email || "Sem e-mail"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMostrarNovaRestricao((v) => !v);
                        setMostrarEditarProf(false);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs cursor-pointer"
                    >
                      {mostrarNovaRestricao
                        ? "Fechar"
                        : "+ Restrição de Horário"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditNome(professorAtual.nome);
                        setEditMatricula(professorAtual.matricula ?? "");
                        setEditEmail(professorAtual.email ?? "");
                        setMostrarEditarProf((v) => !v);
                        setMostrarNovaRestricao(false);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs cursor-pointer"
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleAlternarStatus(professorAtual)}
                      className={`px-3 py-1.5 rounded-lg font-medium text-xs cursor-pointer ${
                        professorAtual.ativo
                          ? "bg-amber-500 hover:bg-amber-600 text-white"
                          : "bg-emerald-600 hover:bg-emerald-700 text-white"
                      }`}
                    >
                      {professorAtual.ativo ? "Inativar" : "Reativar"}
                    </button>

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleExcluirProfessor(professorAtual)}
                      className="px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-medium text-xs cursor-pointer"
                    >
                      Excluir
                    </button>
                  </div>
                </div>

                {mostrarEditarProf && (
                  <form
                    onSubmit={handleSalvarEdicao}
                    className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                  >
                    <div className="sm:col-span-5">
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Nome
                      </label>
                      <input
                        type="text"
                        required
                        value={editNome}
                        onChange={(e) => setEditNome(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Matrícula
                      </label>
                      <input
                        type="text"
                        value={editMatricula}
                        onChange={(e) => setEditMatricula(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] text-slate-500 mb-1">
                        E-mail
                      </label>
                      <input
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <button
                        type="submit"
                        disabled={isPending}
                        className="w-full py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs cursor-pointer"
                      >
                        Salvar
                      </button>
                    </div>
                  </form>
                )}

                {mostrarNovaRestricao && (
                  <form
                    onSubmit={handleAdicionarRestricao}
                    className="pt-3 border-t border-slate-100 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="text-slate-500">Atalhos de turno:</span>
                      <button
                        type="button"
                        onClick={() => {
                          setRestInicio("07:30");
                          setRestFim("10:50");
                        }}
                        className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-100 cursor-pointer"
                      >
                        Manhã (07:30–10:50)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRestInicio("18:30");
                          setRestFim("21:50");
                        }}
                        className="px-2 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-800 hover:bg-indigo-100 cursor-pointer"
                      >
                        Noite (18:30–21:50)
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Dia
                        </label>
                        <select
                          value={restDia}
                          onChange={(e) =>
                            setRestDia(e.target.value as DiaSemanaType)
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        >
                          {DIAS_OPCOES.map((d) => (
                            <option key={d.value} value={d.value}>
                              {d.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Início
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="18:30"
                          value={restInicio}
                          onChange={(e) => setRestInicio(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Fim
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="21:50"
                          value={restFim}
                          onChange={(e) => setRestFim(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Motivo
                        </label>
                        <input
                          type="text"
                          placeholder="Ex: Outra instituição"
                          value={restMotivo}
                          onChange={(e) => setRestMotivo(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <button
                          type="submit"
                          disabled={isPending}
                          className="w-full py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs cursor-pointer"
                        >
                          Bloquear
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                {professorAtual.disponibilidades.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 space-y-1.5">
                    <span className="text-[11px] font-medium text-slate-500">
                      Horários indisponíveis:
                    </span>
                    {professorAtual.disponibilidades.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-xs"
                      >
                        <span className="text-amber-900">
                          <strong>{d.diaSemana}</strong> ({d.horaInicio}–
                          {d.horaFim}) • {d.motivo ?? "Indisponível"}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoverRestricao(d.id)}
                          className="text-red-700 hover:underline text-[11px] cursor-pointer"
                        >
                          Remover
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Disciplinas e Turmas atribuídas */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-xs font-medium text-slate-700">
                    Disciplinas Atribuídas ({professorAtual.ofertas.length})
                  </h3>
                  <Link
                    href="/turmas"
                    className="text-xs text-blue-600 hover:underline font-medium"
                  >
                    Vincular em Turmas e Ofertas →
                  </Link>
                </div>

                {professorAtual.ofertas.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    Nenhuma disciplina vinculada a este professor ainda.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {professorAtual.ofertas.map((of) => {
                      const totalTempos = of.componentes.reduce(
                        (acc, c) => acc + c.qtdBlocos,
                        0
                      );
                      return (
                        <div
                          key={of.id}
                          className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/70"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-white font-medium text-[10px]">
                                {of.turma.codigo}
                              </span>
                              <span className="font-medium text-blue-700">
                                {of.disciplina.codigo}
                              </span>
                              <span className="text-slate-900">
                                {of.disciplina.nome}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {of.modalidade} • {totalTempos} tempo(s)
                            </div>
                          </div>

                          <div className="text-[11px] text-slate-500 space-y-0.5 sm:text-right">
                            {of.componentes.flatMap((c) => c.alocacoes).length ===
                            0 ? (
                              <span className="text-amber-600">
                                Aguardando alocação na grade
                              </span>
                            ) : (
                              of.componentes.flatMap((c) =>
                                c.alocacoes.map((a) => (
                                  <div key={a.id} className="text-emerald-700">
                                    {a.diaSemana.slice(0, 3)} {a.horaInicio}–
                                    {a.horaFim} •{" "}
                                    {a.sala
                                      ? `Sala ${a.sala.codigo}`
                                      : "Online"}
                                  </div>
                                ))
                              )
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
              Cadastre ou selecione um professor à esquerda.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
