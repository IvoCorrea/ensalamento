import { getDadosGradeCompleta } from "@/lib/services/grade-service";
import GradeAlocacaoClient from "@/components/grade/GradeAlocacaoClient";
import DbStatusBanner from "@/components/ui/DbStatusBanner";

export const dynamic = "force-dynamic";

export default async function GradeEAlocacaoPage({
  searchParams,
}: {
  searchParams: Promise<{
    proposta?: string;
    turma?: string;
    modo?: string;
    sala?: string;
  }>;
}) {
  const params = await searchParams;
  const data = await getDadosGradeCompleta(params.proposta);

  return (
    <main className="flex-1 p-5 lg:p-7 space-y-4 max-w-[1400px] w-full mx-auto">
      <DbStatusBanner erro={data.erroBanco} />
      <header>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Grade Horária
        </h1>
      </header>

      <GradeAlocacaoClient
        propostaAtual={data.propostaAtual}
        propostas={data.propostas}
        turmas={data.turmas}
        salas={data.salas}
        alocacoes={data.alocacoes}
        componentesNaoAlocados={data.componentesNaoAlocados}
        validacao={data.validacao}
        slotsManha={data.slotsManha}
        slotsNoite={data.slotsNoite}
        turmaInicialCodigo={params.turma}
        modoInicial={params.modo}
        salaInicialId={params.sala}
      />
    </main>
  );
}
