"use client";

import React, { useEffect, useState } from "react";
import { ChevronRight, History } from "lucide-react";
import { AuthGate } from "@/components/AuthGate";

interface SessionItem {
  id: string;
  direction: string;
  format: string;
  methodology: string | null;
  specialty: string | null;
  businessSphere: string | null;
  difficulty: string;
  status: string;
  overallScore: number | null;
  aiSummary: string | null;
  createdAt: number;
}

interface MessageItem {
  id: string;
  role: string;
  content: string;
  score: number | null;
  methodologyCheck: string | null;
  improvedAnswer: string | null;
}

export default function HistoryPage() {
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [selected, setSelected] = useState<{
    session: SessionItem;
    messages: MessageItem[];
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/training/history")
      .then((r) => (r.ok ? r.json() : { sessions: [] }))
      .then((d) => setSessions(d.sessions || []))
      .finally(() => setLoading(false));
  }, []);

  const openSession = async (id: string) => {
    const res = await fetch(`/api/training/${id}`);
    if (res.ok) {
      const data = await res.json();
      setSelected(data);
    }
  };

  return (
    <AuthGate>
      <div className="space-y-6">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
            Архив и разбор ошибок
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
            История тренировок
          </h1>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-2.5">
            {loading ? (
              <div className="text-sm text-[var(--text-secondary)]">
                Загрузка...
              </div>
            ) : sessions.length === 0 ? (
              <div className="p-6 rounded-2xl border border-dashed border-[var(--border-hairline)] text-sm text-[var(--text-secondary)]">
                История пока пуста.
              </div>
            ) : (
              sessions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => openSession(s.id)}
                  className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-colors cursor-pointer ${
                    selected?.session.id === s.id
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--text-secondary)]">
                      <span className="uppercase">{s.direction}</span>
                      <span>•</span>
                      <span>{s.difficulty}</span>
                      <span>•</span>
                      <span>
                        {new Date(s.createdAt).toLocaleDateString("ru-RU")}
                      </span>
                    </div>
                    <div className="font-semibold text-sm truncate mt-1">
                      {s.methodology || s.specialty || s.businessSphere || s.format}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    <span className="font-mono text-sm font-bold">
                      {s.overallScore != null ? `${s.overallScore}` : "—"}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[var(--text-secondary)]" />
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="lg:col-span-7">
            {!selected ? (
              <div className="p-10 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-center text-sm text-[var(--text-secondary)] flex flex-col items-center gap-2">
                <History className="w-6 h-6 opacity-50" />
                Выберите тренировку слева, чтобы увидеть полный диалог, оценки
                и улучшенные ответы.
              </div>
            ) : (
              <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
                  <div>
                    <h2 className="font-semibold text-base">
                      {selected.session.methodology ||
                        selected.session.specialty ||
                        selected.session.format}
                    </h2>
                    {selected.session.aiSummary && (
                      <p className="text-xs text-[var(--text-secondary)] mt-1">
                        {selected.session.aiSummary}
                      </p>
                    )}
                  </div>
                  {selected.session.overallScore != null && (
                    <div className="text-xl font-bold font-mono text-[var(--accent-primary)]">
                      {selected.session.overallScore}/100
                    </div>
                  )}
                </div>

                <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                  {selected.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-3.5 rounded-xl text-xs space-y-2 ${
                        m.role === "user"
                          ? "bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20"
                          : "bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                      }`}
                    >
                      <div className="flex justify-between font-semibold">
                        <span>
                          {m.role === "user" ? "Ваш ответ" : "AI-тренер"}
                        </span>
                        {m.score != null && (
                          <span className="font-mono">{m.score}/100</span>
                        )}
                      </div>
                      <div className="whitespace-pre-wrap leading-relaxed">
                        {m.content}
                      </div>
                      {m.methodologyCheck && (
                        <div className="pt-2 border-t border-[var(--border-hairline)] text-[var(--text-secondary)]">
                          <strong>Разбор:</strong> {m.methodologyCheck}
                        </div>
                      )}
                      {m.improvedAnswer && (
                        <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
                          <strong>Эталонный вариант:</strong>{" "}
                          {m.improvedAnswer}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AuthGate>
  );
}
