import { getDadosDashboard } from "@/lib/services/grade-service";
import DbStatusBanner from "@/components/ui/DbStatusBanner";
import HomeClient from "@/components/dashboard/HomeClient";

export const dynamic = "force-dynamic";

export default async function DashboardHomePage() {
  const data = await getDadosDashboard();

  return (
    <main className="flex-1 p-5 lg:p-7 space-y-5 max-w-[1280px] w-full mx-auto">
      <DbStatusBanner erro={data.erroBanco} />

      <HomeClient
        periodoCodigo={data.periodoLetivo?.codigo ?? "2026.1"}
        statusValidacao={data.validacaoAtual?.statusValidacao ?? null}
        resumo={data.resumo}
        turmas={data.turmas}
        cursos={data.cursos.map((c) => ({
          id: c.id,
          codigo: c.codigo,
          nome: c.nome,
          matrizesCount: c.matrizes.length,
          turmasCount: c.turmas.length,
        }))}
        propostas={data.propostas.map((p) => ({
          id: p.id,
          nome: p.nome,
          status: p.status,
          alocacoesCount: p._count.alocacoes,
        }))}
      />
    </main>
  );
}
