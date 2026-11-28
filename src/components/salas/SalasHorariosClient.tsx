"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  criarSalaAction,
  alternarManutencaoSalaAction,
  excluirSalaAction,
  adicionarRestricaoSalaAction,
  removerRestricaoSalaAction,
} from "@/app/actions/grade-actions";

interface SalaItem {
  id: string;
  codigo: string;
  bloco: string;
  andar: string;
  capacidade: number;
  ativa: boolean;
  emManutencao: boolean;
  disponibilidades: {
    id: string;
    diaSemana: "SEGUNDA" | "TERCA" | "QUARTA" | "QUINTA" | "SEXTA" | "SABADO";
    horaInicio: string;
    horaFim: string;
    disponivel: boolean;
    motivo: string | null;
  }[];
  alocacoes: {
    id: string;
    diaSemana: string;
    horaInicio: string;
    horaFim: string;
    componente: {
      oferta: {
        turma: { codigo: string };
        disciplina: { nome: string };
      };
    };
  }[];
}

export default function SalasHorariosClient({
  salas,
}: {
  salas: SalaItem[];
  slotsManha?: { inicio: string; fim: string; label: string }[];
  slotsNoite?: { inicio: string; fim: string; label: string }[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [salaSelecionadaId, setSalaSelecionadaId] = useState<string>(
    salas[0]?.id ?? ""
  );
  const [feedback, setFeedback] = useState<{
    tipo: "ok" | "erro";
    msg: string;
  } | null>(null);

  const [mostrarNovaSala, setMostrarNovaSala] = useState(false);
  const [mostrarNovaRestricao, setMostrarNovaRestricao] = useState(false);

  // Form Nova Sala
  const [codigo, setCodigo] = useState("");
  const [bloco, setBloco] = useState("Bloco A");
  const [andar, setAndar] = useState("1º Andar");
  const [capacidade, setCapacidade] = useState(50);
  const [emManutencao, setEmManutencao] = useState(false);

  // Form Restrição
  const [restDia, setRestDia] = useState<
    "SEGUNDA" | "TERCA" | "QUARTA" | "QUINTA" | "SEXTA"
  >("SEXTA");
  const [restInicio, setRestInicio] = useState("18:30");
  const [restFim, setRestFim] = useState("21:50");
  const [restMotivo, setRestMotivo] = useState("");

  const salaAtual =
    salas.find((s) => s.id === salaSelecionadaId) ?? salas[0] ?? null;

  const handleCriarSala = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await criarSalaAction({
        codigo,
        bloco,
        andar,
        capacidade: Number(capacidade),
        emManutencao,
      });
      if (!res.sucesso) {
        setFeedback({ tipo: "erro", msg: res.erro || "Erro ao criar sala." });
      } else {
        setFeedback({
          tipo: "ok",
          msg: `Sala ${codigo.toUpperCase()} cadastrada.`,
        });
        setCodigo("");
        setMostrarNovaSala(false);
        router.refresh();
      }
    });
  };

  const handleAlternarManutencao = (sala: SalaItem) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await alternarManutencaoSalaAction(
        sala.id,
        !sala.emManutencao
      );
      if (res.sucesso) {
        setFeedback({
          tipo: "ok",
          msg: !sala.emManutencao
            ? `Sala ${sala.codigo} em manutenção.`
            : `Sala ${sala.codigo} liberada.`,
        });
        router.refresh();
      }
    });
  };

  const handleExcluirSala = (sala: SalaItem) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await excluirSalaAction(sala.id);
      if (!res.sucesso) {
        setFeedback({
          tipo: "erro",
          msg: res.erro || "Não foi possível excluir a sala.",
        });
      } else {
        setFeedback({ tipo: "ok", msg: `Sala ${sala.codigo} removida.` });
        router.refresh();
      }
    });
  };

  const handleAdicionarRestricao = (e: React.FormEvent) => {
    e.preventDefault();
    if (!salaAtual) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await adicionarRestricaoSalaAction({
        salaId: salaAtual.id,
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
          msg: `Bloqueio adicionado na sala ${salaAtual.codigo}.`,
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
      await removerRestricaoSalaAction(id);
      setFeedback({ tipo: "ok", msg: "Bloqueio removido." });
      router.refresh();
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
        {/* Coluna Esquerda: Lista enxuta de Salas */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-900">
              Salas ({salas.length})
            </h2>
            <button
              type="button"
              onClick={() => setMostrarNovaSala((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
            >
              {mostrarNovaSala ? "Fechar" : "+ Nova"}
            </button>
          </div>

          {mostrarNovaSala && (
            <form
              onSubmit={handleCriarSala}
              className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5"
            >
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Código (A201)"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs uppercase"
                />
                <input
                  type="number"
                  required
                  min={5}
                  max={300}
                  placeholder="Capacidade"
                  value={capacidade}
                  onChange={(e) => setCapacidade(Number(e.target.value))}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Bloco"
                  value={bloco}
                  onChange={(e) => setBloco(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Andar"
                  value={andar}
                  onChange={(e) => setAndar(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={emManutencao}
                  onChange={(e) => setEmManutencao(e.target.checked)}
                />
                Em manutenção
              </label>

              <button
                type="submit"
                disabled={isPending}
                className="w-full py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs cursor-pointer"
              >
                Salvar Sala
              </button>
            </form>
          )}

          <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-0.5">
            {salas.map((s) => {
              const selecionada = s.id === salaAtual?.id;
              return (
                <div
                  key={s.id}
                  onClick={() => setSalaSelecionadaId(s.id)}
                  className={`px-3 py-2.5 rounded-lg border cursor-pointer transition-colors ${
                    selecionada
                      ? "bg-blue-50/80 border-blue-400"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-slate-900">
                        Sala {s.codigo}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                          s.emManutencao
                            ? "bg-red-50 text-red-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {s.emManutencao ? "Manutenção" : "Ativa"}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500">
                      {s.capacidade} lug.
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {s.bloco} • {s.alocacoes.length} aula(s)
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Coluna Direita: Detalhes da Sala */}
        <div className="lg:col-span-8 space-y-4">
          {salaAtual ? (
            <>
              <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-900 text-white font-medium text-xs">
                        Sala {salaAtual.codigo}
                      </span>
                      <h2 className="text-sm font-semibold text-slate-900">
                        {salaAtual.bloco} • {salaAtual.andar}
                      </h2>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Capacidade: {salaAtual.capacidade} lugares
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMostrarNovaRestricao((v) => !v)}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs cursor-pointer"
                    >
                      {mostrarNovaRestricao ? "Fechar" : "+ Bloquear Horário"}
                    </button>

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleAlternarManutencao(salaAtual)}
                      className={`px-3 py-1.5 rounded-lg font-medium text-xs cursor-pointer ${
                        salaAtual.emManutencao
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : "bg-amber-500 hover:bg-amber-600 text-white"
                      }`}
                    >
                      {salaAtual.emManutencao ? "Liberar Sala" : "Manutenção"}
                    </button>

                    <Link
                      href={`/grade?modo=sala&sala=${salaAtual.id}`}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs"
                    >
                      Ver Grade →
                    </Link>

                    {salaAtual.alocacoes.length === 0 && (
                      <button
                        type="button"
                        onClick={() => handleExcluirSala(salaAtual)}
                        className="px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-medium text-xs cursor-pointer"
                      >
                        Excluir
                      </button>
                    )}
                  </div>
                </div>

                {mostrarNovaRestricao && (
                  <form
                    onSubmit={handleAdicionarRestricao}
                    className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-12 gap-2 items-end"
                  >
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Dia
                      </label>
                      <select
                        value={restDia}
                        onChange={(e) =>
                          setRestDia(e.target.value as typeof restDia)
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      >
                        <option value="SEGUNDA">Segunda</option>
                        <option value="TERCA">Terça</option>
                        <option value="QUARTA">Quarta</option>
                        <option value="QUINTA">Quinta</option>
                        <option value="SEXTA">Sexta</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Início
                      </label>
                      <input
                        type="text"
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
                        placeholder="Ex: Limpeza"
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
                  </form>
                )}

                {salaAtual.disponibilidades.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 space-y-1.5">
                    <span className="text-[11px] font-medium text-slate-500">
                      Bloqueios ativos:
                    </span>
                    {salaAtual.disponibilidades.map((d) => (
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

              {/* Aulas Alocadas */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200">
                  <h3 className="text-xs font-medium text-slate-700">
                    Aulas Alocadas ({salaAtual.alocacoes.length})
                  </h3>
                </div>
                {salaAtual.alocacoes.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    Nenhuma aula alocada nesta sala.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {salaAtual.alocacoes.map((a) => (
                      <div
                        key={a.id}
                        className="px-4 py-2.5 flex items-center justify-between hover:bg-slate-50/70"
                      >
                        <div>
                          <span className="font-medium text-blue-700 mr-2">
                            {a.componente.oferta.turma.codigo}
                          </span>
                          <span className="text-slate-900">
                            {a.componente.oferta.disciplina.nome}
                          </span>
                        </div>
                        <div className="text-slate-500">
                          {a.diaSemana.slice(0, 3)} • {a.horaInicio}–{a.horaFim}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
