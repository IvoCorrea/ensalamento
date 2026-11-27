"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function DbStatusBanner({ erro }: { erro?: string | null }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  if (!erro) return null;

  return (
    <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-amber-200/80 text-amber-950 text-[11px] font-medium uppercase tracking-wider">
          Banco de Dados Indisponível
        </div>
        <h2 className="text-sm font-semibold text-amber-950">
          Não foi possível conectar ao servidor PostgreSQL / Supabase
        </h2>
        <p className="text-xs text-amber-900 leading-relaxed">{erro}</p>
      </div>

      <button
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => router.refresh())}
        className="px-4 py-2.5 rounded-xl bg-amber-900 hover:bg-amber-950 disabled:opacity-60 text-white font-medium text-xs shrink-0 transition-colors cursor-pointer"
      >
        {isPending ? "Verificando conexão..." : "Tentar Reconectar"}
      </button>
    </div>
  );
}
