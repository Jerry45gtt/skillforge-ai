"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Flame,
  Rocket,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { AuthGate } from "@/components/AuthGate";
import { ProgressChart } from "@/components/ProgressChart";

interface DashboardData {
  stats: {
    totalSessions: number;
    completedSessions: number;
    avgScore: number;
    adaptiveLevel: string;
  };
  progressSeries: {
    label: string;
    score: number;
    direction: string;
    topic: string;
    date: string;
  }[];
  weakTopics: {
    id: string;
    skillName: string;
    category: string;
    avgScore: number;
    attempts: number;
  }[];
  strongTopics: {
    id: string;
    skillName: string;
    avgScore: number;
  }[];
  recentSessions: {
    id: string;
    direction: string;
    format: string;
    methodology: string | null;
    specialty: string | null;
    overallScore: number | null;
    status: string;
    createdAt: number;
  }[];
}

function getRankInfo(completed: number, avgScore: number) {
  if (completed >= 15 && avgScore >= 80) {
    return { title: "Мастер переговоров", next: "Максимальный ранг", pct: 100 };
  }
  if (completed >= 7 && avgScore >= 65) {
    return { title: "Уверенный практик", next: "До «Мастера»: 15 сессий и 80+ баллов", pct: 70 };
  }
  if (completed >= 2) {
    return { title: "Исследователь", next: "До «Практика»: 7 сессий", pct: 40 };
  }
  return { title: "Новичок", next: "Пройдите первую тренировку, чтобы открыть прогресс", pct: 15 };
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  const completed = data?.stats.completedSessions ?? 0;
  const avg = data?.stats.avgScore ?? 0;
  const rank = getRankInfo(completed, avg);

  return (
    <AuthGate>
      <div className="space-y-6">
        {/* Hero Quick-Start Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ваш AI-спарринг партнёр</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Прокачайте навыки на живых сценариях — без скучной теории
              </h1>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Не обязательно знать маркетинг заранее: выберите готовый сценарий
                ниже, а AI подскажет каждый шаг, оценит ответ от 0 до 100 и покажет,
                как сказать ещё сильнее.
              </p>
            </div>

            {/* Rank Card */}
            <div className="lg:w-72 shrink-0 p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase text-[var(--text-secondary)]">
                  Ваш статус
                </span>
                <span className="text-xs font-semibold text-[var(--accent-primary)]">
                  {rank.title}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[var(--bg-surface)] overflow-hidden">
                <div
                  className="h-full bg-[var(--accent-primary)] rounded-full transition-all duration-500"
                  style={{ width: `${rank.pct}%` }}
                />
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                {rank.next}
              </div>
            </div>
          </div>

          {/* 3 Easy Entry Cards */}
          <div className="grid sm:grid-cols-3 gap-3 mt-6 pt-5 border-t border-[var(--border-hairline)]">
            <Link
              href="/train/sales?preset=easy-client"
              className="group p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] transition-all"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)]">
                  <Rocket className="w-3.5 h-3.5" /> Лёгкий старт
                </span>
                <ArrowUpRight className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)] transition-colors" />
              </div>
              <div className="font-semibold text-sm">
                Отработать «Дорого!»
              </div>
              <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                Простая формула Боль → Решение (PAS). Подойдёт даже новичкам.
              </div>
            </Link>

            <Link
              href="/train/interview"
              className="group p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] transition-all"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
                  <Briefcase className="w-3.5 h-3.5" /> Карьера
                </span>
                <ArrowUpRight className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)] transition-colors" />
              </div>
              <div className="font-semibold text-sm">
                Репетиция собеседования
              </div>
              <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                Выберите профессию или вставьте текст реальной вакансии.
              </div>
            </Link>

            <Link
              href="/knowledge"
              className="group p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] transition-all"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <BookOpen className="w-3.5 h-3.5" /> Шпаргалка
                </span>
                <ArrowUpRight className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)] transition-colors" />
              </div>
              <div className="font-semibold text-sm">
                12 методик за 3 минуты
              </div>
              <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                Понятные примеры и расшифровка каждого термина.
              </div>
            </Link>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Средний балл",
              hint: "Из 100 возможных",
              value: loading ? "—" : `${avg}/100`,
              icon: Award,
            },
            {
              label: "Завершено сессий",
              hint: "С подробным разбором",
              value: loading ? "—" : String(completed),
              icon: CheckCircle2,
            },
            {
              label: "Ваш уровень",
              hint: "Подстраивается под вас",
              value: loading ? "—" : data?.stats.adaptiveLevel || "Middle",
              icon: TrendingUp,
            },
            {
              label: "Тем на повторение",
              hint: "Где можно набрать больше",
              value: loading ? "—" : String(data?.weakTopics.length ?? 0),
              icon: Flame,
            },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--text-secondary)]/40 transition-colors"
              >
                <div className="flex items-center justify-between text-[var(--text-secondary)] text-xs mb-1.5">
                  <span>{kpi.label}</span>
                  <Icon className="w-4 h-4 text-[var(--accent-primary)]" />
                </div>
                <div className="text-2xl font-bold font-mono">{kpi.value}</div>
                <div className="text-[11px] text-[var(--text-secondary)] mt-1">
                  {kpi.hint}
                </div>
              </div>
            );
          })}
        </div>

        {/* Chart + Weak Topics */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-semibold text-base">Динамика баллов</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Чем выше линия, тем увереннее ваши ответы
                </p>
              </div>
              <Link
                href="/train/sales"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-medium"
              >
                <Zap className="w-3.5 h-3.5" /> Быстрый старт
              </Link>
            </div>
            <ProgressChart data={data?.progressSeries || []} />
          </div>

          <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="w-4 h-4 text-amber-500" />
                <h2 className="font-semibold text-base">Работа над ошибками</h2>
              </div>
              {!data?.weakTopics?.length ? (
                <div className="p-4 rounded-xl bg-[var(--bg-subtle)] text-xs text-[var(--text-secondary)] leading-relaxed">
                  Пока здесь пусто — пройдите 1–2 тренировки, и система сама
                  подскажет, какие навыки стоит подтянуть в первую очередь.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {data.weakTopics.slice(0, 4).map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium truncate">
                          {t.skillName}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          Попыток: {t.attempts}
                        </div>
                      </div>
                      <span className="font-mono text-xs font-semibold text-amber-600 dark:text-amber-400">
                        {t.avgScore}/100
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/history"
              className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline"
            >
              <span>Открыть историю и разборы</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Recent Sessions */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-base">Последние тренировки</h2>
            <Link
              href="/history"
              className="text-xs text-[var(--accent-primary)] hover:underline"
            >
              Все сессии
            </Link>
          </div>
          {!data?.recentSessions?.length ? (
            <div className="text-sm text-[var(--text-secondary)] py-6 text-center">
              Пока нет тренировок. Нажмите «Лёгкий старт» выше, чтобы попробовать!
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {data.recentSessions.map((s) => (
                <Link
                  key={s.id}
                  href={`/history?session=${s.id}`}
                  className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] transition-colors"
                >
                  <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] mb-1.5">
                    <span className="uppercase font-mono">{s.direction}</span>
                    <span>
                      {new Date(s.createdAt).toLocaleDateString("ru-RU")}
                    </span>
                  </div>
                  <div className="font-medium text-sm truncate">
                    {s.methodology || s.specialty || s.format}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-[var(--text-secondary)]">
                      {s.status === "completed" ? "Завершена" : "Активна"}
                    </span>
                    <span className="font-mono font-semibold">
                      {s.overallScore != null ? `${s.overallScore}/100` : "—"}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </AuthGate>
  );
}
