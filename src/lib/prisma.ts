import { PrismaClient } from "@prisma/client";

const FALLBACK_POOLER_URL =
  "postgresql://postgres.lystsvvwmwgeagvvvyog:bvtOj8TXf89U44Kw@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1&pool_timeout=10&connect_timeout=5";

function getSanitizedDatabaseUrl(): string {
  const raw = process.env.DATABASE_URL;
  if (!raw || !raw.trim()) return FALLBACK_POOLER_URL;

  let url = raw
    .trim()
    .replace(/^DATABASE_URL\s*=\s*/i, "")
    .replace(/^["']+|["']+$/g, "")
    .trim();

  if (!url.startsWith("postgres")) {
    return FALLBACK_POOLER_URL;
  }

  // Usa a porta 6543 (Transaction Pooler) no Supabase para evitar estouro de conexões e erro de prepared statements em Serverless
  if (url.includes("pooler.supabase.com:5432")) {
    url = url.replace("pooler.supabase.com:5432", "pooler.supabase.com:6543");
  }

  const params: string[] = [];
  if (url.includes("pooler.supabase.com") && !url.includes("pgbouncer=")) {
    params.push("pgbouncer=true");
  }
  if (!url.includes("connection_limit=")) {
    params.push("connection_limit=1");
  }
  if (!url.includes("pool_timeout=")) {
    params.push("pool_timeout=10");
  }
  if (!url.includes("connect_timeout=")) {
    params.push("connect_timeout=5");
  }

  if (params.length > 0) {
    const sep = url.includes("?") ? "&" : "?";
    url = `${url}${sep}${params.join("&")}`;
  }

  return url;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const sanitizedUrl = getSanitizedDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: { db: { url: sanitizedUrl } },
    log:
      process.env.NODE_ENV === "development"
        ? ["error", "warn"]
        : ["error"],
  });

globalForPrisma.prisma = prisma;
