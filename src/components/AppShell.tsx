"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Briefcase,
  Compass,
  History,
  LogOut,
  Menu,
  Moon,
  Send,
  Sparkles,
  Sun,
  Target,
  X,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";

export interface NavUser {
  id: string;
  name: string;
  email: string;
  adaptiveLevel: string;
}

const NAV_ITEMS = [
  { href: "/", label: "Дашборд", icon: BarChart3 },
  { href: "/train/sales", label: "Продажи и маркетинг", icon: Target },
  { href: "/train/interview", label: "Собеседования", icon: Briefcase },
  { href: "/plan", label: "План обучения", icon: Compass },
  { href: "/history", label: "История и ошибки", icon: History },
  { href: "/knowledge", label: "База знаний", icon: BookOpen },
  { href: "/integrations", label: "Telegram и API", icon: Send },
];

export function AppShell({
  user,
  onLogout,
  children,
}: {
  user: NavUser;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between p-4">
      <div>
        <div className="flex items-center gap-2.5 px-2 py-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-[var(--accent-primary)] text-white flex items-center justify-center font-bold text-sm">
            SF
          </div>
          <div>
            <div className="font-semibold text-sm tracking-tight">SkillForge AI</div>
            <div className="text-[11px] text-[var(--text-secondary)]">
              Pro Skills Studio
            </div>
          </div>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-[var(--accent-primary)] text-white"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-4 border-t border-[var(--border-hairline)]">
        <div className="px-3 py-2.5 rounded-xl bg-[var(--bg-subtle)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium truncate">{user.name}</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
              {user.adaptiveLevel}
            </span>
          </div>
          <div className="text-[11px] text-[var(--text-secondary)] truncate mt-0.5">
            {user.email}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            {theme === "dark" ? (
              <>
                <Sun className="w-3.5 h-3.5" /> Светлая
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" /> Тёмная
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onLogout}
            title="Выйти"
            className="p-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-red-500 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-68 max-w-[80vw] bg-[var(--bg-surface)] h-full z-10 border-r border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-[var(--bg-subtle)]"
            >
              <X className="w-5 h-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg border border-[var(--border-hairline)]"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-1.5 font-semibold text-sm">
            <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" />
            SkillForge AI
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-[var(--border-hairline)]"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
