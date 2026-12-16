"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, Send } from "lucide-react";
import { AuthGate } from "@/components/AuthGate";

export default function IntegrationsPage() {
  const [position, setPosition] = useState("Middle Frontend Engineer (React)");
  const [matchPercent, setMatchPercent] = useState(64);
  const [missingSkills, setMissingSkills] = useState(
    "Next.js App Router, Web Performance, System Design"
  );
  const [vacancyDescription, setVacancyDescription] = useState(
    "Ищем Frontend-разработчика для высоконагруженного SaaS-портала. Стек: React 19, Next.js, TypeScript, оптимизация Core Web Vitals."
  );

  const [result, setResult] = useState<{
    shortCode: string;
    webUrl: string;
    telegramUrl: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const testApi = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/v1/resume-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          position,
          matchPercent: Number(matchPercent),
          missingSkills: missingSkills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          vacancyDescription,
        }),
      });
      const data = await res.json();
      if (res.ok) setResult(data);
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <AuthGate>
      <div className="space-y-6">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
            Telegram и внешние сервисы
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
            Telegram-бот и API конструктора резюме
          </h1>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-4">
            <div className="flex items-center gap-2 font-semibold text-base">
              <Send className="w-4 h-4 text-[var(--accent-primary)]" />
              Встроенный Telegram-бот
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Бот управляется полностью через интерактивные inline-кнопки без
              текстовых команд: выбор направления (Продажи / Собеседования / Своя
              тема), выбор навыка, подсказка, следующий вопрос и завершение с
              итогами.
            </p>
            <div className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs font-mono space-y-1.5">
              <div>Webhook (Vercel): POST /api/telegram/webhook</div>
              <div>Локальный запуск: npm run bot:dev</div>
            </div>
          </div>

          <div className="lg:col-span-6 p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-4">
            <h2 className="font-semibold text-base">
              Открытое API: POST /api/v1/resume-import
            </h2>
            <form onSubmit={testApi} className="space-y-3">
              <div className="grid sm:grid-cols-3 gap-2.5">
                <input
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="Должность"
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs"
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={matchPercent}
                  onChange={(e) => setMatchPercent(Number(e.target.value))}
                  placeholder="Совпадение %"
                  className="px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-mono"
                />
              </div>
              <input
                value={missingSkills}
                onChange={(e) => setMissingSkills(e.target.value)}
                placeholder="Недостающие навыки через запятую"
                className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs"
              />
              <textarea
                rows={3}
                value={vacancyDescription}
                onChange={(e) => setVacancyDescription(e.target.value)}
                placeholder="Описание вакансии"
                className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2.5 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-medium cursor-pointer"
              >
                {loading
                  ? "Генерация ссылки..."
                  : "Протестировать API и получить ссылки"}
              </button>
            </form>

            {result && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-2 text-xs">
                <div className="font-semibold text-emerald-700 dark:text-emerald-300">
                  Короткие ссылки созданы (код: {result.shortCode})
                </div>
                <div className="flex items-center justify-between gap-2 bg-[var(--bg-surface)] p-2 rounded-lg border border-[var(--border-hairline)]">
                  <span className="font-mono truncate">{result.webUrl}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyText(result.webUrl)}
                      className="p-1 hover:text-[var(--accent-primary)] cursor-pointer"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <Link
                      href={`/r/${result.shortCode}`}
                      className="p-1 hover:text-[var(--accent-primary)]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
                <div className="font-mono text-[11px] break-all text-[var(--text-secondary)]">
                  Telegram: {result.telegramUrl}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AuthGate>
  );
}
