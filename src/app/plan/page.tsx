"use client";

import React, { useEffect, useState } from "react";
import { Compass, Sparkles } from "lucide-react";
import { AuthGate } from "@/components/AuthGate";

interface LearningPlan {
  id: string;
  title: string;
  summary: string;
  modules: {
    week: string;
    focus: string;
    tasks: string[];
    targetScore: number;
  }[];
}

export default function LearningPlanPage() {
  const [plan, setPlan] = useState<LearningPlan | null>(null);
  const [goal, setGoal] = useState("");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/learning-plan")
      .then((r) => (r.ok ? r.json() : { plan: null }))
      .then((d) => setPlan(d.plan || null))
      .finally(() => setLoading(false));
  }, []);

  const generate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setError("");
    try {
      const res = await fetch("/api/learning-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка генерации");
      setPlan(data.plan);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <AuthGate>
      <div className="space-y-6">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
            AI-наставник
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
            Персональный план обучения
          </h1>
        </div>

        <form
          onSubmit={generate}
          className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="Ваша цель (например: пройти собеседование на Senior Frontend или поднять конверсию B2B-звонков)"
            className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
          />
          <button
            type="submit"
            disabled={generating}
            className="px-5 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            <span>{generating ? "Составляю..." : "Сформировать план"}</span>
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-500">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-sm text-[var(--text-secondary)]">Загрузка...</div>
        ) : !plan ? (
          <div className="p-8 rounded-2xl border border-dashed border-[var(--border-hairline)] text-center text-sm text-[var(--text-secondary)]">
            Укажите вашу цель выше и нажмите «Сформировать план» — AI учтёт
            текущую статистику и слабые темы.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
              <div className="flex items-center gap-2 font-semibold text-lg">
                <Compass className="w-5 h-5 text-[var(--accent-primary)]" />
                {plan.title}
              </div>
              <p className="text-sm text-[var(--text-secondary)] mt-2">
                {plan.summary}
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {plan.modules.map((m, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold uppercase text-[var(--accent-primary)]">
                      {m.week}
                    </span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--bg-subtle)]">
                      Цель: {m.targetScore}/100
                    </span>
                  </div>
                  <div className="font-semibold text-sm">{m.focus}</div>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-[var(--text-secondary)]">
                    {m.tasks.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AuthGate>
  );
}
