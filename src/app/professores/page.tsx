import { getDadosProfessores } from "@/lib/services/grade-service";
import ProfessoresClient from "@/components/professores/ProfessoresClient";
import DbStatusBanner from "@/components/ui/DbStatusBanner";

export const dynamic = "force-dynamic";

export default async function ProfessoresPage() {
  const { professores, erroBanco } = await getDadosProfessores();

  return (
    <main className="flex-1 p-5 lg:p-7 space-y-5 max-w-[1280px] w-full mx-auto">
      <DbStatusBanner erro={erroBanco} />
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Professores
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Cadastre docentes, defina restrições de horário e acompanhe as
            disciplinas atribuídas.
          </p>
        </div>
      </header>

      <ProfessoresClient professores={professores} />
    </main>
  );
}
