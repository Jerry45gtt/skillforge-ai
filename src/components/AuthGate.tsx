"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Lock, Sparkles } from "lucide-react";
import { AppShell, type NavUser } from "./AppShell";
import { useTheme } from "./ThemeProvider";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<NavUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d) => setUser(d.user || null))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка авторизации");
      setUser(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async () => {
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка демо-входа");
      setUser(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-secondary)] text-sm">
        Загрузка SkillForge AI...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen grid lg:grid-cols-2 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <div className="hidden lg:flex flex-col justify-between p-12 bg-[var(--bg-surface)] border-r border-[var(--border-hairline)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent-primary)] text-white flex items-center justify-center font-bold">
              SF
            </div>
            <span className="font-semibold text-lg tracking-tight">
              SkillForge AI
            </span>
          </div>

          <div className="max-w-lg space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              Тренажёр нового поколения
            </div>
            <h1 className="text-4xl font-bold tracking-tight leading-tight">
              Оттачивайте продажи и собеседования на реальных сценариях
            </h1>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              12 методик продаж (PAS, AIDA, PASTOR, FAB...), 5 форматов
              собеседований, разбор по 100-балльной шкале, голосовой ввод и
              встроенный Telegram-бот.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2 text-sm">
              {[
                "12 методик продаж",
                "Анализ вакансий",
                "Голосовые ответы",
                "Режим экзамена",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)]" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="text-xs text-[var(--text-secondary)]">
            Серверные AI-ключи • Облачная БД • Готово к Vercel
          </div>
        </div>

        <div className="flex flex-col justify-center items-center p-6 sm:p-12 relative">
          <button
            type="button"
            onClick={toggleTheme}
            className="absolute top-6 right-6 text-xs px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] cursor-pointer"
          >
            {theme === "dark" ? "Светлая тема" : "Тёмная тема"}
          </button>

          <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <Lock className="w-4 h-4 text-[var(--accent-primary)]" />
              <h2 className="text-xl font-semibold">
                {mode === "login" ? "Вход в кабинет" : "Создание аккаунта"}
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--bg-subtle)] mb-6">
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  mode === "login"
                    ? "bg-[var(--bg-surface)] shadow-xs"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                Вход
              </button>
              <button
                type="button"
                onClick={() => setMode("register")}
                className={`py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  mode === "register"
                    ? "bg-[var(--bg-surface)] shadow-xs"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                Регистрация
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <div>
                  <label className="block text-xs font-medium mb-1.5">
                    Имя
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Иван Петров"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">
                  Пароль
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Минимум 6 символов"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                />
              </div>

              {error && (
                <div className="text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? "Подождите..."
                    : mode === "login"
                    ? "Войти"
                    : "Создать аккаунт"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-5 pt-5 border-t border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={handleDemo}
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:opacity-90 text-xs font-medium cursor-pointer"
              >
                Быстрый демо-вход без регистрации
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AppShell user={user} onLogout={handleLogout}>
      {children}
    </AppShell>
  );
}
