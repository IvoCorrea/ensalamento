import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import AppShell from "@/components/layout/AppShell";

const futuraFallback = localFont({
  src: [
    {
      path: "./fonts/futura-geometric-latin-normal.woff2",
      weight: "100 900",
      style: "normal",
    },
    {
      path: "./fonts/futura-geometric-latin-italic.woff2",
      weight: "100 900",
      style: "italic",
    },
  ],
  variable: "--font-futura",
  display: "swap",
  fallback: ["Futura", "Century Gothic", "sans-serif"],
});

export const metadata: Metadata = {
  title: "SOMA • Sistema de Organização de Matrizes Acadêmicas e Alocação de Salas",
  description:
    "Sistema acadêmico de organização de matrizes curriculares, ofertas por modalidade e ensalamento inteligente de salas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${futuraFallback.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
