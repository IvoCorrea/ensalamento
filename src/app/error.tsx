"use client";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isRscError441 =
    error.message?.includes("#441") ||
    error.message?.includes("Server Components render");

  const mensagemAmigavel = isRscError441
    ? "Falha ao consultar o servidor ou banco de dados durante a renderização (React #441). Verifique se o projeto no Supabase está ativo (não pausado) e se a variável DATABASE_URL está correta."
    : error.message || "Erro interno na renderização";

  return (
    <main className="flex-1 p-6 lg:p-10 max-w-3xl mx-auto w-full flex items-center justify-center">
      <div className="bg-white rounded-2xl border border-red-200 shadow-sm p-6 lg:p-8 space-y-4 w-full">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-medium uppercase">
          Erro na Aplicação
        </div>
        <h1 className="text-xl font-semibold text-slate-900">
          Ocorreu um erro ao carregar esta página
        </h1>

        <p className="text-xs text-slate-600 leading-relaxed">
          {mensagemAmigavel}
        </p>

        <div className="p-4 rounded-xl bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto space-y-1">
          <div className="text-red-400 font-medium">
            Detalhe: {error.message || "Erro interno na renderização"}
          </div>
          {error.digest && (
            <div className="text-slate-400">Digest ID: {error.digest}</div>
          )}
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs transition-colors cursor-pointer"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    </main>
  );
}
