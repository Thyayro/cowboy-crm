import type { Metadata } from "next";
import { Inter, Geist } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { Sidebar } from "@/components/layout/Sidebar";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cowboy CRM | Galactic Frontier",
  description: "CRM de Comando Tático para Operações de Consórcio",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={cn("dark", geist.variable)}>
      <body
        suppressHydrationWarning
        className={cn(inter.className, "antialiased selection:bg-primary/30 selection:text-primary")}
      >
        <ThemeProvider>
          <div className="relative flex h-screen overflow-hidden bg-background text-foreground transition-all duration-700 grid-bg">
            {/* Global Galactic Effects */}
            <div className="crt-overlay" />

            <Sidebar />

            <main className="flex-1 overflow-auto relative">
              <div className="scanlines" />
              {children}
            </main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
