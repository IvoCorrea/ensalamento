import { getDadosSalasEHorarios } from "@/lib/services/grade-service";
import SalasHorariosClient from "@/components/salas/SalasHorariosClient";
import DbStatusBanner from "@/components/ui/DbStatusBanner";

export const dynamic = "force-dynamic";

export default async function SalasEHorariosPage() {
  const { salas, slotsManha, slotsNoite, erroBanco } =
    await getDadosSalasEHorarios();

  return (
    <main className="flex-1 p-5 lg:p-7 space-y-5 max-w-[1280px] w-full mx-auto">
      <DbStatusBanner erro={erroBanco} />
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Salas
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800">
            Manhã 07:30–10:50
          </span>
          <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-800">
            Noite 18:30–21:50
          </span>
          <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-800">
            Sábado Remoto
          </span>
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
