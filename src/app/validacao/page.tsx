import { getDadosGradeCompleta } from "@/lib/services/grade-service";
import ValidacaoPropostaClient from "@/components/validacao/ValidacaoPropostaClient";
import DbStatusBanner from "@/components/ui/DbStatusBanner";

export const dynamic = "force-dynamic";

export default async function ValidacaoDaPropostaPage({
  searchParams,
}: {
  searchParams: Promise<{ proposta?: string }>;
}) {
  const params = await searchParams;
  const data = await getDadosGradeCompleta(params.proposta);

  const totalSalasCapazesPorTurma: Record<string, number> = {};
  for (const t of data.turmas) {
    totalSalasCapazesPorTurma[t.codigo] = data.salas.filter(
      (s) => !s.emManutencao && s.capacidade >= t.qtdAlunos
    ).length;
  }

  return (
    <main className="flex-1 p-5 lg:p-7 space-y-5 max-w-[1280px] w-full mx-auto">
      <DbStatusBanner erro={data.erroBanco} />
      <header>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Validação
        </h1>
      </header>

      <ValidacaoPropostaClient
        propostaAtual={data.propostaAtual}
        propostas={data.propostas}
        validacao={data.validacao}
        componentesNaoAlocados={data.componentesNaoAlocados}
        totalSalasCapazesPorTurma={totalSalasCapazesPorTurma}
      />
    </main>
  );
}
