import { getDadosGradeCompleta } from "@/lib/services/grade-service";
import ValidacaoPropostaClient from "@/components/validacao/ValidacaoPropostaClient";
import InfoButton from "@/components/ui/InfoButton";
import DbStatusBanner from "@/components/ui/DbStatusBanner";

export const dynamic = "force-dynamic";

export default async function ValidacaoDaPropostaPage({
  searchParams,
}: {
  searchParams: Promise<{ proposta?: string }>;
}) {
  const params = await searchParams;
  const data = await getDadosGradeCompleta(params.proposta);

  // Calcula quantas salas ativas suportam a capacidade de cada turma
  const totalSalasCapazesPorTurma: Record<string, number> = {};
  for (const t of data.turmas) {
    totalSalasCapazesPorTurma[t.codigo] = data.salas.filter(
      (s) => !s.emManutencao && s.capacidade >= t.qtdAlunos
    ).length;
  }

  return (
    <main className="flex-1 p-6 lg:p-8 space-y-6 max-w-[1500px] w-full mx-auto">
      <DbStatusBanner erro={data.erroBanco} />
      <header className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <span className="px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-800 text-xs font-extrabold uppercase tracking-wide">
          Auditoria e Validação
        </span>
        <div className="flex items-center gap-2 mt-2">
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Auditoria, Validação de Conflitos e Confirmação da Proposta
          </h1>
          <InfoButton text="Inspecione a conformidade da proposta de grade, resolva possíveis conflitos de horários e salas, e oficialize a grade do semestre." />
        </div>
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
