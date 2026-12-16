"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Briefcase, Play, Sparkles } from "lucide-react";
import { AuthGate } from "@/components/AuthGate";
import {
  TrainingWorkspace,
  type TrainingMsg,
} from "@/components/TrainingWorkspace";

interface ResumeImportData {
  shortCode: string;
  position: string;
  matchPercent: number;
  missingSkills: string[];
  vacancyDescription: string;
  candidateName?: string | null;
}

export default function ResumeGapPage() {
  const params = useParams<{ code: string }>();
  const code = params?.code;
  const [data, setData] = useState<ResumeImportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [starting, setStarting] = useState(false);
  const [activeSession, setActiveSession] = useState<{
    sessionId: string;
    firstMessage: TrainingMsg;
    title: string;
  } | null>(null);

  useEffect(() => {
    if (!code) return;
    fetch(`/api/v1/resume-import/${code}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Ссылка не найдена");
        setData(d);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Ошибка"))
      .finally(() => setLoading(false));
  }, [code]);

  const startGapTraining = async () => {
    if (!data) return;
    setStarting(true);
    setError("");
    try {
      const res = await fetch("/api/training/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          direction: "resume_gap",
          format: "simulation",
          specialty: data.missingSkills.join(", ") || data.position,
          difficulty: "Adaptive",
          resumeImportCode: data.shortCode,
        }),
      });
      const started = await res.json();
      if (!res.ok) throw new Error(started.error || "Ошибка старта");
      setActiveSession({
        sessionId: started.sessionId,
        firstMessage: started.firstMessage,
        title: `Пробелы: ${data.position}`,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка запуска");
    } finally {
      setStarting(false);
    }
  };

  return (
    <AuthGate>
      <div className="space-y-6">
        {loading ? (
          <div className="p-8 text-sm text-[var(--text-secondary)]">
            Загрузка профиля вакансии...
          </div>
        ) : error && !data ? (
          <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-sm text-red-500">
            {error}
          </div>
        ) : activeSession ? (
          <TrainingWorkspace
            sessionId={activeSession.sessionId}
            initialMessage={activeSession.firstMessage}
            examMode={false}
            timeLimitSec={0}
            title={activeSession.title}
            onReset={() => setActiveSession(null)}
          />
        ) : (
          data && (
            <div className="max-w-3xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-[var(--accent-primary)]">
                    <Sparkles className="w-3.5 h-3.5" /> Импорт из конструктора
                    резюме
                  </div>
                  <h1 className="text-2xl font-bold mt-1 flex items-center gap-2">
                    <Briefcase className="w-5 h-5" />
                    {data.position}
                  </h1>
                </div>

                <div className="px-4 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-center">
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    Совпадение
                  </div>
                  <div className="text-xl font-bold font-mono">
                    {data.matchPercent}%
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold mb-2">
                  Недостающие навыки для тренировки:
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.missingSkills.length > 0 ? (
                    data.missingSkills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 rounded-lg text-xs font-medium bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] border border-[var(--accent-primary)]/20"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[var(--text-secondary)]">
                      Общие требования вакансии
                    </span>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] whitespace-pre-wrap max-h-48 overflow-y-auto">
                {data.vacancyDescription}
              </div>

              {error && (
                <div className="text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={startGapTraining}
                disabled={starting}
                className="w-full py-3 px-5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>
                  {starting
                    ? "Подготовка персонального тренажёра..."
                    : "Начать тренировку по недостающим навыкам"}
                </span>
              </button>
            </div>
          )
        )}
      </div>
    </AuthGate>
  );
}
