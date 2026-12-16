"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Award,
  Bot,
  CheckCircle2,
  Clock,
  Flag,
  HelpCircle,
  Lightbulb,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import { VoiceButton } from "./VoiceButton";

export interface TrainingMsg {
  id: string;
  role: "assistant" | "user";
  content: string;
  questionType?: string;
  options?: string[];
  evaluation?: {
    score: number;
    criteria: { name: string; score: number; comment: string }[];
    methodologyCheck?: string | null;
    strengths: string[];
    weaknesses: string[];
    improvedAnswer: string;
  };
}

export interface SessionSummary {
  sessionId: string;
  overallScore: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

function scoreBadge(score: number) {
  if (score >= 80)
    return {
      label: "Отличный ход!",
      cls: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    };
  if (score >= 60)
    return {
      label: "Хорошо, можно усилить",
      cls: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
    };
  return {
    label: "Есть над чем поработать",
    cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  };
}

export function TrainingWorkspace({
  sessionId,
  initialMessage,
  examMode,
  timeLimitSec,
  title,
  methodologyGuide,
  onReset,
}: {
  sessionId: string;
  initialMessage: TrainingMsg;
  examMode: boolean;
  timeLimitSec: number;
  title: string;
  methodologyGuide?: {
    name: string;
    steps: { letter: string; title: string; description: string }[];
  } | null;
  onReset: () => void;
}) {
  const [messages, setMessages] = useState<TrainingMsg[]>([initialMessage]);
  const [answer, setAnswer] = useState("");
  const [sending, setSending] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(timeLimitSec || 600);

  useEffect(() => {
    if (!examMode || summary) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examMode, summary]);

  const lastAssistant = [...messages]
    .reverse()
    .find((m) => m.role === "assistant");
  const lastEvaluation = [...messages]
    .reverse()
    .find((m) => m.role === "user" && m.evaluation)?.evaluation;

  const sendAnswer = async (textToSubmit: string) => {
    if (!textToSubmit.trim() || sending || summary) return;
    setSending(true);
    setError(null);
    setHint(null);

    try {
      const res = await fetch("/api/training/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, answer: textToSubmit.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка оценки");

      setMessages((prev) => [
        ...prev,
        {
          id: `u_${Date.now()}`,
          role: "user",
          content: textToSubmit.trim(),
          evaluation: data.evaluation,
        },
        data.nextMessage,
      ]);
      setAnswer("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка отправки ответа");
    } finally {
      setSending(false);
    }
  };

  const handleHint = async () => {
    if (examMode || sending) return;
    setError(null);
    try {
      const res = await fetch("/api/training/hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка подсказки");
      setHint(data.hint);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка");
    }
  };

  const handleFinish = async () => {
    if (sending || summary) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/training/finish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка завершения");
      setSummary(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка завершения");
    } finally {
      setSending(false);
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  if (summary) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
              Итоги тренировки
            </div>
            <h2 className="text-2xl font-bold mt-1">{title}</h2>
          </div>
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
            <Award className="w-6 h-6 text-[var(--accent-primary)]" />
            <div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                Итоговый балл
              </div>
              <div className="text-xl font-bold font-mono">
                {summary.overallScore}/100
              </div>
            </div>
          </div>
        </div>

        <p className="text-sm leading-relaxed">{summary.summary}</p>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <div className="font-semibold text-sm text-emerald-700 dark:text-emerald-300 mb-2">
              Сильные стороны
            </div>
            <ul className="space-y-1.5 text-sm">
              {summary.strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <div className="font-semibold text-sm text-amber-700 dark:text-amber-300 mb-2">
              Зоны роста
            </div>
            <ul className="space-y-1.5 text-sm">
              {summary.weaknesses.map((w, i) => (
                <li key={i} className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
          <div className="font-semibold text-sm mb-2">
            Персональные рекомендации
          </div>
          <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--text-secondary)]">
            {summary.recommendations.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="px-5 py-2.5 rounded-xl bg-[var(--accent-primary)] text-white text-sm font-medium cursor-pointer"
          >
            Начать новую тренировку
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Beginner-friendly Methodology Cheat-sheet Strip */}
      {methodologyGuide && !examMode && (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <HelpCircle className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>Шпаргалка по методике {methodologyGuide.name}:</span>
            </div>
            <button
              type="button"
              onClick={() => setShowGuide((v) => !v)}
              className="text-xs text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              {showGuide ? "Скрыть" : "Показать"}
            </button>
          </div>
          {showGuide && (
            <div className="grid sm:grid-cols-3 lg:grid-cols-4 gap-2 mt-2.5">
              {methodologyGuide.steps.map((s, i) => (
                <div
                  key={i}
                  className="p-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs"
                >
                  <div className="font-semibold">
                    <span className="font-mono text-[var(--accent-primary)] mr-1">
                      {i + 1}. {s.letter}
                    </span>
                    {s.title}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                    {s.description}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left: Active Dialogue / Task */}
        <div className="lg:col-span-7 flex flex-col bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
              <span className="font-semibold text-sm truncate">{title}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {examMode && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500/15 text-red-600 dark:text-red-400 text-xs font-mono font-semibold">
                  <Clock className="w-3.5 h-3.5" />
                  {formatTimer(secondsLeft)}
                </span>
              )}
              <button
                type="button"
                onClick={handleFinish}
                disabled={sending}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-medium hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
                Завершить
              </button>
            </div>
          </div>

          <div className="flex-1 p-5 space-y-4 max-h-[520px] overflow-y-auto">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {m.role === "assistant" && (
                  <div className="w-7 h-7 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-center shrink-0 mt-1">
                    <Bot className="w-4 h-4 text-[var(--accent-primary)]" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                    m.role === "user"
                      ? "bg-[var(--accent-primary)] text-white"
                      : "bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                  }`}
                >
                  {m.content}
                  {m.role === "user" && m.evaluation && (
                    <div className="mt-2 pt-2 border-t border-white/25 text-xs font-mono flex items-center justify-between gap-3">
                      <span>Оценка: {m.evaluation.score}/100</span>
                    </div>
                  )}
                </div>
                {m.role === "user" && (
                  <div className="w-7 h-7 rounded-lg bg-[var(--accent-primary)]/15 flex items-center justify-center shrink-0 mt-1">
                    <User className="w-4 h-4 text-[var(--accent-primary)]" />
                  </div>
                )}
              </div>
            ))}
            {sending && (
              <div className="text-xs text-[var(--text-secondary)] animate-pulse">
                AI анализирует ответ и готовит следующий шаг...
              </div>
            )}
          </div>

          {hint && (
            <div className="mx-5 mb-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs">
              <span className="font-semibold">Подсказка от тренера: </span>
              {hint}
            </div>
          )}

          {error && (
            <div className="mx-5 mb-3 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-500">
              {error}
            </div>
          )}

          {/* MCQ quick buttons if applicable */}
          {lastAssistant?.options && lastAssistant.options.length > 0 && (
            <div className="px-5 pb-3 grid sm:grid-cols-2 gap-2">
              {lastAssistant.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={sending}
                  onClick={() => sendAnswer(opt)}
                  className="text-left px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-xs font-medium transition-colors cursor-pointer"
                >
                  <span className="font-mono text-[var(--accent-primary)] mr-1.5">
                    {idx + 1}.
                  </span>
                  {opt}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendAnswer(answer);
            }}
            className="p-4 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5"
          >
            <textarea
              rows={3}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Напишите ответ своими словами или надиктуйте голосом..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <VoiceButton
                  disabled={sending}
                  onTranscript={(txt) =>
                    setAnswer((prev) => (prev ? `${prev} ${txt}` : txt))
                  }
                />
                {!examMode && (
                  <button
                    type="button"
                    onClick={handleHint}
                    disabled={sending}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:opacity-90 cursor-pointer"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                    Подсказка
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={sending || !answer.trim()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-xs font-medium cursor-pointer disabled:opacity-50"
              >
                <span>Отправить ответ</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>

        {/* Right: Live AI Evaluation Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5">
            <div className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-3">
              AI-разбор последнего ответа
            </div>

            {!lastEvaluation ? (
              <div className="text-sm text-[var(--text-secondary)] py-8 px-4 text-center border border-dashed border-[var(--border-hairline)] rounded-xl space-y-2">
                <div className="font-medium text-[var(--text-primary)]">
                  Не бойтесь ошибиться!
                </div>
                <p className="text-xs leading-relaxed">
                  Ответьте так, как считаете нужным. После отправки AI поставит
                  оценку от 0 до 100, объяснит что сработало и покажет идеальный
                  вариант ответа.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] space-y-2">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${scoreBadge(lastEvaluation.score).cls}`}
                    >
                      {scoreBadge(lastEvaluation.score).label}
                    </span>
                    <span className="text-2xl font-bold font-mono text-[var(--accent-primary)]">
                      {lastEvaluation.score}/100
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[var(--bg-surface)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--accent-primary)] rounded-full transition-all duration-500"
                      style={{ width: `${lastEvaluation.score}%` }}
                    />
                  </div>
                </div>

                {lastEvaluation.criteria.length > 0 && (
                  <div className="space-y-2">
                    {lastEvaluation.criteria.map((c, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-xl border border-[var(--border-hairline)] text-xs"
                      >
                        <div className="flex justify-between font-medium mb-1">
                          <span>{c.name}</span>
                          <span className="font-mono">{c.score}/100</span>
                        </div>
                        <p className="text-[var(--text-secondary)]">
                          {c.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {lastEvaluation.methodologyCheck && (
                  <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs">
                    <div className="font-semibold text-blue-700 dark:text-blue-300 mb-1">
                      Проверка методики и структуры
                    </div>
                    <p>{lastEvaluation.methodologyCheck}</p>
                  </div>
                )}

                {lastEvaluation.improvedAnswer && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
                    <div className="font-semibold text-emerald-700 dark:text-emerald-300 mb-1">
                      Как можно ответить ещё сильнее
                    </div>
                    <p className="whitespace-pre-wrap leading-relaxed">
                      {lastEvaluation.improvedAnswer}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
