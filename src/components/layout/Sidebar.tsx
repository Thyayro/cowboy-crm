"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useTheme } from "@/components/theme/ThemeProvider";
import {
  LayoutDashboard,
  Users,
  Megaphone,
  MessageCircle,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Zap,
  QrCode,
  Menu,
} from "lucide-react";
import Image from "next/image";
import { useMediaQuery } from "@/hooks/use-media-query";
import { Button as UIButton } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/crm", label: "Contatos", icon: Users },
  { href: "/campanhas", label: "Campanhas", icon: Megaphone },
  { href: "/automacoes", label: "Automações", icon: Zap },
  { href: "/chat", label: "WhatsApp Chat", icon: MessageCircle },
  { href: "/whatsapp/conectar", label: "Canal de Entrada", icon: QrCode },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMobile = useMediaQuery("(max-width: 1024px)");
  const { theme, toggleTheme } = useTheme();

  const SidebarContent = (
    <div className="flex flex-col h-full bg-sidebar-bg border-r border-sidebar-border relative overflow-hidden group/sidebar transition-colors duration-300">
      {/* Logo Section */}
      <div className={cn(
        "flex items-center gap-3 border-b border-sidebar-border transition-all duration-500 relative z-10",
        (collapsed && !isMobile) ? "p-5 justify-center" : "p-6"
      )}>
        <div className="w-10 h-10 flex-shrink-0">
          <div className="w-full h-full bg-primary rounded-lg flex items-center justify-center text-white">
            <LayoutDashboard size={20} />
          </div>
        </div>
        {(!collapsed || isMobile) && (
          <div className="flex flex-col">
            <p className="text-foreground font-bold text-lg leading-none tracking-tight">
              Cowboy
            </p>
            <p className="text-muted-foreground text-[10px] font-medium tracking-wide mt-1">
              CRM de Performance
            </p>
          </div>
        )}
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1 relative z-10 overflow-y-auto scrollbar-hide">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => isMobile && setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg transition-all duration-200 relative group/item overflow-hidden",
                (collapsed && !isMobile) ? "p-3 justify-center" : "px-4 py-3",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
              )}
            >
              <Icon size={18} className={cn("transition-transform duration-200 group-hover/item:scale-110", active && "text-primary")} />

              {(!collapsed || isMobile) && (
                <span className={cn(
                  "text-sm font-medium transition-all duration-200",
                  active ? "opacity-100" : "opacity-80"
                )}>
                  {label}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border relative z-10 mt-auto">
        <button
          onClick={toggleTheme}
          className={cn(
            "flex items-center gap-3 rounded-lg transition-all duration-200 w-full text-muted-foreground hover:text-primary hover:bg-primary/5",
            (collapsed && !isMobile) ? "p-3 justify-center" : "px-4 py-3"
          )}
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          {(!collapsed || isMobile) && (
            <span className="text-sm font-medium">
              {theme === "dark" ? "Modo Claro" : "Modo Escuro"}
            </span>
          )}
        </button>
      </div>
    </div>
  );

  if (isMobile) {
    const mobileMenuItems = navItems.slice(0, 4); // Dashboard, CRM, Campanhas, Automacoes

    return (
      <>
        {/* Mobile Header */}
        <div className="fixed top-0 left-0 w-full h-16 bg-background border-b border-border z-40 lg:hidden flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <span className="font-bold text-lg text-primary">Cowboy CRM</span>
          </div>
          <UIButton
            variant="outline"
            size="icon"
            className="rounded-lg h-10 w-10"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </UIButton>
        </div>

        {/* Tactical Bottom Nav */}
        <nav className="fixed bottom-0 left-0 w-full h-16 bg-background border-t border-border z-40 lg:hidden flex items-center justify-around px-4">
          {mobileMenuItems.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-col items-center gap-1 transition-all",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              >
                <Icon size={20} />
                <span className="text-[10px] font-bold">
                  {label.split(' ')[0]}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Mobile Sidebar/Drawer overlay */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex">
            <div className="fixed inset-0 bg-black/80 backdrop-blur-md animate-in fade-in duration-500" onClick={() => setMobileOpen(false)} />
            <div className="relative flex flex-col w-[280px] max-w-[85vw] h-full shadow-2xl animate-in slide-in-from-left duration-500 border-r border-primary/20">
              <div className="absolute top-4 right-4 z-10">
                <UIButton variant="ghost" size="icon" onClick={() => setMobileOpen(false)} className="text-primary hover:bg-primary/10">
                  <ChevronLeft className="h-6 w-6" />
                </UIButton>
              </div>
              {SidebarContent}
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <aside
      className={cn(
        "relative flex flex-col shrink-0 transition-all duration-500 ease-in-out",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {SidebarContent}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-10 rounded-md bg-white dark:bg-gray-800 border border-border flex items-center justify-center cursor-pointer text-muted-foreground hover:text-primary transition-all z-20 shadow-sm"
      >
        {collapsed ? (
          <ChevronRight size={14} />
        ) : (
          <ChevronLeft size={14} />
        )}
      </button>
    </aside>
  );
}
