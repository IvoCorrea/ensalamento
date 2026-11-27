import { getDadosTurmasEOfertas } from "@/lib/services/grade-service";
import TurmasOfertasClient from "@/components/turmas/TurmasOfertasClient";
import InfoButton from "@/components/ui/InfoButton";
import DbStatusBanner from "@/components/ui/DbStatusBanner";

export const dynamic = "force-dynamic";

export default async function TurmasEOfertasPage({
  searchParams,
}: {
  searchParams: Promise<{ turma?: string }>;
}) {
  const params = await searchParams;
  const { turmas, cursos, disciplinas, erroBanco } = await getDadosTurmasEOfertas();

  return (
    <main className="flex-1 p-6 lg:p-8 space-y-6 max-w-[1500px] w-full mx-auto">
      <DbStatusBanner erro={erroBanco} />
      <header className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-medium uppercase tracking-wide">
          Turmas e Ofertas
        </span>
        <div className="flex items-center gap-2 mt-2">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Gestão de Turmas e Ofertas por Modalidade
          </h1>
          <InfoButton text="Cadastre turmas nos turnos Manhã e Noite, defina o número estimado de alunos, importe disciplinas da matriz ou organize ofertas por modalidade de ensino." />
        </div>
      </header>

      <TurmasOfertasClient
        turmas={turmas}
        cursos={cursos}
        disciplinas={disciplinas}
        turmaInicialId={params.turma}
      />
    </main>
  );
}
