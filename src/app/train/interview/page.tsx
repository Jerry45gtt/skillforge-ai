"use client";

import React, { useState } from "react";
import { FileText, Play, ShieldAlert } from "lucide-react";
import { AuthGate } from "@/components/AuthGate";
import {
  TrainingWorkspace,
  type TrainingMsg,
} from "@/components/TrainingWorkspace";
import {
  DIFFICULTY_LEVELS,
  INTERVIEW_DIRECTIONS,
  INTERVIEW_FORMATS,
} from "@/lib/knowledge/data";

export default function InterviewTrainerPage() {
  const [directionIdx, setDirectionIdx] = useState(0);
  const currentDirection = INTERVIEW_DIRECTIONS[directionIdx];
  const [specialty, setSpecialty] = useState(currentDirection.specialties[0]);
  const [format, setFormat] = useState("simulation");
  const [difficulty, setDifficulty] = useState<string>("Adaptive");
  const [vacancyText, setVacancyText] = useState("");
  const [examMode, setExamMode] = useState(false);

  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const [activeSession, setActiveSession] = useState<{
    sessionId: string;
    firstMessage: TrainingMsg;
    title: string;
  } | null>(null);

  const handleDirectionChange = (idx: number) => {
    setDirectionIdx(idx);
    setSpecialty(INTERVIEW_DIRECTIONS[idx].specialties[0]);
  };

  const handleStart = async () => {
    setStarting(true);
    setError("");
    try {
      const res = await fetch("/api/training/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          direction: "interview",
          format,
          specialty: `${currentDirection.id}: ${specialty}`,
          difficulty,
          vacancyText: vacancyText.trim() || null,
          examMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка запуска");

      setActiveSession({
        sessionId: data.sessionId,
        firstMessage: data.firstMessage,
        title: vacancyText.trim()
          ? `Собеседование по вакансии • ${specialty}`
          : `${currentDirection.id} • ${specialty}`,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка");
    } finally {
      setStarting(false);
    }
  };

  return (
    <AuthGate>
      <div className="space-y-6">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
            Направление 2
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
            Подготовка к собеседованиям
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            5 форматов от тестирования до поиска ошибок и симуляции с
            уточняющими вопросами. Можно вставить текст конкретной вакансии.
          </p>
        </div>

        {activeSession ? (
          <TrainingWorkspace
            sessionId={activeSession.sessionId}
            initialMessage={activeSession.firstMessage}
            examMode={examMode}
            timeLimitSec={900}
            title={activeSession.title}
            onReset={() => setActiveSession(null)}
          />
        ) : (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
              {/* Direction & Specialty */}
              <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-4">
                <h2 className="font-semibold text-sm">
                  1. Направление и специализация
                </h2>
                <div className="grid sm:grid-cols-3 gap-2.5">
                  {INTERVIEW_DIRECTIONS.map((d, idx) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleDirectionChange(idx)}
                      className={`p-3 rounded-xl border text-left text-xs font-medium cursor-pointer ${
                        directionIdx === idx
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                          : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                      }`}
                    >
                      {d.id}
                    </button>
                  ))}
                </div>

                <div className="pt-2">
                  <div className="text-xs text-[var(--text-secondary)] mb-2">
                    Специализация:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {currentDirection.specialties.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSpecialty(s)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                          specialty === s
                            ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                            : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 5 Formats */}
              <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
                <h2 className="font-semibold text-sm mb-3">
                  2. Формат тренировки (5 форматов)
                </h2>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {INTERVIEW_FORMATS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFormat(f.id)}
                      className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                        format === f.id
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                          : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                      }`}
                    >
                      <div className="font-medium text-xs">{f.label}</div>
                      <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                        {f.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Vacancy Paste */}
              <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-2.5">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[var(--accent-primary)]" />
                  <h2 className="font-semibold text-sm">
                    3. Подготовка по конкретной вакансии (опционально)
                  </h2>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Вставьте описание вакансии — AI проанализирует требования и
                  сформирует индивидуальное собеседование под неё.
                </p>
                <textarea
                  rows={5}
                  value={vacancyText}
                  onChange={(e) => setVacancyText(e.target.value)}
                  placeholder="Вставьте текст вакансии: обязанности, стек, требования к опыту..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm resize-y focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                />
              </div>
            </div>

            {/* Right: Difficulty, Exam Mode, Launch */}
            <div className="lg:col-span-4 space-y-5">
              <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Уровень сложности
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {DIFFICULTY_LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setDifficulty(lvl)}
                        className={`py-2 px-3 rounded-xl text-xs font-medium border cursor-pointer ${
                          difficulty === lvl
                            ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                            : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center justify-between p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] cursor-pointer">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-[var(--accent-primary)]" />
                    <div>
                      <div className="text-xs font-semibold">Режим экзамена</div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        Таймер 15 мин, без подсказок
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={examMode}
                    onChange={(e) => setExamMode(e.target.checked)}
                    className="w-4 h-4 accent-[var(--accent-primary)]"
                  />
                </label>

                {error && (
                  <div className="text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                    {error}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleStart}
                  disabled={starting}
                  className="w-full py-3 px-4 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Play className="w-4 h-4" />
                  <span>
                    {starting ? "Подготовка интервью..." : "Начать собеседование"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AuthGate>
  );
}
