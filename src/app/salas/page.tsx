import { getDadosSalasEHorarios } from "@/lib/services/grade-service";
import SalasHorariosClient from "@/components/salas/SalasHorariosClient";
import InfoButton from "@/components/ui/InfoButton";
import DbStatusBanner from "@/components/ui/DbStatusBanner";

export const dynamic = "force-dynamic";

export default async function SalasEHorariosPage() {
  const { salas, slotsManha, slotsNoite, erroBanco } = await getDadosSalasEHorarios();

  return (
    <main className="flex-1 p-6 lg:p-8 space-y-6 max-w-[1500px] w-full mx-auto">
      <DbStatusBanner erro={erroBanco} />
      <header className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <span className="px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-800 text-xs font-extrabold uppercase tracking-wide">
          Espaços Físicos e Horários
        </span>
        <div className="flex items-center gap-2 mt-2">
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Salas Físicas, Capacidades e Horários Disponíveis
          </h1>
          <InfoButton text="Gerencie o inventário de salas de aula e laboratórios, capacidades de alunos, bloqueios por manutenção ou períodos de indisponibilidade e consulte as grades de horários dos turnos." />
        </div>
      </header>

      <SalasHorariosClient
        salas={salas}
        slotsManha={slotsManha}
        slotsNoite={slotsNoite}
      />
    </main>
  );
}
