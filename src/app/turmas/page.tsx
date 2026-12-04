import { getDadosTurmasEOfertas } from "@/lib/services/grade-service";
import TurmasOfertasClient from "@/components/turmas/TurmasOfertasClient";
import DbStatusBanner from "@/components/ui/DbStatusBanner";

export const dynamic = "force-dynamic";

export default async function TurmasEOfertasPage({
  searchParams,
}: {
  searchParams: Promise<{ turma?: string }>;
}) {
  const params = await searchParams;
  const { turmas, cursos, disciplinas, professores, erroBanco } =
    await getDadosTurmasEOfertas();

  return (
    <main className="flex-1 p-5 lg:p-7 space-y-5 max-w-[1280px] w-full mx-auto">
      <DbStatusBanner erro={erroBanco} />
      <header>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Turmas e Ofertas
        </h1>
      </header>

      <TurmasOfertasClient
        turmas={turmas}
        cursos={cursos}
        disciplinas={disciplinas}
        professores={professores}
        turmaInicialId={params.turma}
      />
    </main>
  );
}
