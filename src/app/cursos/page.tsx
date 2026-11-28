import { getDadosCursosEMatrizes } from "@/lib/services/grade-service";
import CursosMatrizesClient from "@/components/cursos/CursosMatrizesClient";
import DbStatusBanner from "@/components/ui/DbStatusBanner";

export const dynamic = "force-dynamic";

export default async function CursosEMatrizesPage() {
  const { cursos, disciplinas, erroBanco } = await getDadosCursosEMatrizes();

  return (
    <main className="flex-1 p-5 lg:p-7 space-y-5 max-w-[1280px] w-full mx-auto">
      <DbStatusBanner erro={erroBanco} />
      <header>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Cursos e Matrizes
        </h1>
      </header>

      <CursosMatrizesClient cursos={cursos} disciplinas={disciplinas} />
    </main>
  );
}
