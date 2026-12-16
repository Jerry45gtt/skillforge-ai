"use client";

import React, { useEffect, useState } from "react";
import {
  HelpCircle,
  Play,
  Plus,
  Rocket,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import { AuthGate } from "@/components/AuthGate";
import {
  TrainingWorkspace,
  type TrainingMsg,
} from "@/components/TrainingWorkspace";
import {
  BUSINESS_SPHERES,
  CLIENT_PERSONAS,
  DIFFICULTY_LEVELS,
  SALES_FORMATS,
  SALES_METHODOLOGIES,
} from "@/lib/knowledge/data";

interface CustomScenario {
  id: string;
  title: string;
  productOrRole: string;
  targetAudience: string;
  description: string;
  methodology: string | null;
}

const BEGINNER_MISSIONS = [
  {
    title: "Клиент говорит: «Это дорого!»",
    badge: "Хит для новичков",
    desc: "Отработка главного возражения по простой схеме PAS (Боль → Усиление → Решение).",
    methodology: "PAS",
    format: "objections",
    persona: "skeptical",
    sphere: "B2B SaaS / IT-сервисы",
  },
  {
    title: "Быстрая презентация продукта",
    badge: "3 шага",
    desc: "Научитесь переводить свойства товара в понятную выгоду для клиента (FAB).",
    methodology: "FAB",
    format: "presentation",
    persona: "interested",
    sphere: "E-commerce и ритейл",
  },
  {
    title: "Сильный пост или письмо клиенту",
    badge: "Копирайтинг",
    desc: "Напишите продающий текст по классической формуле внимания и интереса (AIDA).",
    methodology: "AIDA",
    format: "copywriting",
    persona: "hesitant",
    sphere: "EdTech и онлайн-образование",
  },
];

export default function SalesTrainerPage() {
  const [methodology, setMethodology] = useState("PAS");
  const [sphere, setSphere] = useState(BUSINESS_SPHERES[0]);
  const [difficulty, setDifficulty] = useState<string>("Adaptive");
  const [format, setFormat] = useState("simulation");
  const [persona, setPersona] = useState("skeptical");
  const [examMode, setExamMode] = useState(false);

  const [scenarios, setScenarios] = useState<CustomScenario[]>([]);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>("");
  const [showNewScenario, setShowNewScenario] = useState(false);
  const [scTitle, setScTitle] = useState("");
  const [scProduct, setScProduct] = useState("");
  const [scAudience, setScAudience] = useState("");
  const [scDesc, setScDesc] = useState("");

  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const [activeSession, setActiveSession] = useState<{
    sessionId: string;
    firstMessage: TrainingMsg;
    title: string;
    methodologyId: string;
  } | null>(null);

  const selectedMethodInfo =
    SALES_METHODOLOGIES.find((m) => m.id === methodology) ||
    SALES_METHODOLOGIES[0];

  useEffect(() => {
    fetch("/api/scenarios")
      .then((r) => (r.ok ? r.json() : { scenarios: [] }))
      .then((d) =>
        setScenarios(
          (d.scenarios || []).filter(
            (s: CustomScenario & { category?: string }) =>
              s.category === "sales"
          )
        )
      );
  }, []);

  const createScenario = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/scenarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: "sales",
        title: scTitle,
        productOrRole: scProduct,
        targetAudience: scAudience,
        description: scDesc,
        methodology,
        difficulty,
      }),
    });
    const data = await res.json();
    if (res.ok && data.scenario) {
      setScenarios((prev) => [data.scenario, ...prev]);
      setSelectedScenarioId(data.scenario.id);
      setShowNewScenario(false);
      setScTitle("");
      setScProduct("");
      setScAudience("");
      setScDesc("");
    }
  };

  const deleteScenario = async (id: string) => {
    await fetch(`/api/scenarios/${id}`, { method: "DELETE" });
    setScenarios((prev) => prev.filter((s) => s.id !== id));
    if (selectedScenarioId === id) setSelectedScenarioId("");
  };

  const launchTraining = async (overrides?: {
    methodology?: string;
    format?: string;
    persona?: string;
    sphere?: string;
  }) => {
    const m = overrides?.methodology ?? methodology;
    const f = overrides?.format ?? format;
    const p = overrides?.persona ?? persona;
    const s = overrides?.sphere ?? sphere;

    setMethodology(m);
    setFormat(f);
    setPersona(p);
    setSphere(s);

    setStarting(true);
    setError("");
    try {
      const res = await fetch("/api/training/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          direction: "sales",
          format: f,
          methodology: m,
          businessSphere: s,
          difficulty,
          clientPersona: p,
          examMode,
          customScenarioId: selectedScenarioId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка запуска");

      setActiveSession({
        sessionId: data.sessionId,
        firstMessage: data.firstMessage,
        title: `Продажи • ${m} • ${s}`,
        methodologyId: m,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка");
    } finally {
      setStarting(false);
    }
  };

  const activeGuide = activeSession
    ? SALES_METHODOLOGIES.find((m) => m.id === activeSession.methodologyId)
    : null;

  return (
    <AuthGate>
      <div className="space-y-6">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
            Направление 1
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
            Тренажёр продаж и маркетинга
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Выберите готовый быстрый старт ниже — или настройте любую из 12
            методик с подсказкой простыми словами.
          </p>
        </div>

        {activeSession ? (
          <TrainingWorkspace
            sessionId={activeSession.sessionId}
            initialMessage={activeSession.firstMessage}
            examMode={examMode}
            timeLimitSec={600}
            title={activeSession.title}
            methodologyGuide={
              activeGuide
                ? { name: activeGuide.name, steps: activeGuide.steps }
                : null
            }
            onReset={() => setActiveSession(null)}
          />
        ) : (
          <div className="space-y-6">
            {/* Beginner 1-click Missions */}
            <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Rocket className="w-4 h-4 text-[var(--accent-primary)]" />
                  <span>Не знаете с чего начать? Готовые миссии в 1 клик:</span>
                </div>
              </div>
              <div className="grid md:grid-cols-3 gap-3">
                {BEGINNER_MISSIONS.map((m) => (
                  <button
                    key={m.title}
                    type="button"
                    disabled={starting}
                    onClick={() => launchTraining(m)}
                    className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]">
                        {m.badge}
                      </span>
                      <span className="text-xs font-mono text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)]">
                        Старт →
                      </span>
                    </div>
                    <div className="font-semibold text-sm">{m.title}</div>
                    <div className="text-xs text-[var(--text-secondary)] mt-1">
                      {m.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 space-y-6">
                {/* 12 Methodologies + Plain-Russian Cheat Sheet */}
                <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-semibold text-sm">
                      1. Выберите методику (12 техник)
                    </h2>
                    <button
                      type="button"
                      onClick={() => setMethodology("PAS")}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Не знаю маркетинг — выбрать самую простую (PAS)
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {SALES_METHODOLOGIES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMethodology(m.id)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          methodology === m.id
                            ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                            : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--text-secondary)]"
                        }`}
                      >
                        <div className="font-mono font-bold text-sm">
                          {m.name}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)] line-clamp-2 mt-0.5">
                          {m.tagline}
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Plain-language explanation card for selected methodology */}
                  <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <HelpCircle className="w-4 h-4 text-[var(--accent-primary)]" />
                        <span>
                          Как работает {selectedMethodInfo.name} простыми словами
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {selectedMethodInfo.bestFor.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-2">
                      {selectedMethodInfo.steps.map((s, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs"
                        >
                          <div className="font-semibold">
                            <span className="font-mono text-[var(--accent-primary)] mr-1">
                              {s.letter}:
                            </span>
                            {s.title}
                          </div>
                          <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                            {s.description}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="text-xs text-[var(--text-secondary)] bg-[var(--bg-surface)] p-3 rounded-lg border border-[var(--border-hairline)]">
                      <span className="font-semibold text-[var(--text-primary)]">
                        Пример:
                      </span>{" "}
                      {selectedMethodInfo.example}
                    </div>
                  </div>
                </div>

                {/* Format & Persona */}
                <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-5">
                  <div>
                    <h2 className="font-semibold text-sm mb-3">
                      2. Формат тренировки
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {SALES_FORMATS.map((f) => (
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

                  <div>
                    <h2 className="font-semibold text-sm mb-3">
                      3. Характер клиента
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {CLIENT_PERSONAS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPersona(p.id)}
                          className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                            persona === p.id
                              ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                              : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                          }`}
                        >
                          <div className="font-medium text-xs">{p.label}</div>
                          <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                            {p.desc}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Sphere, Difficulty, Custom Scenario, Launch */}
              <div className="lg:col-span-4 space-y-5">
                <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Сфера бизнеса
                    </label>
                    <select
                      value={sphere}
                      onChange={(e) => setSphere(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm"
                    >
                      {BUSINESS_SPHERES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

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
                        <div className="text-xs font-semibold">
                          Режим экзамена
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          Таймер 10 мин, без подсказок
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
                    onClick={() => launchTraining()}
                    disabled={starting}
                    className="w-full py-3 px-4 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <Play className="w-4 h-4" />
                    <span>
                      {starting ? "Генерация задания..." : "Начать тренировку"}
                    </span>
                  </button>
                </div>

                {/* Custom Scenarios */}
                <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      Свои сценарии
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowNewScenario((v) => !v)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Создать
                    </button>
                  </div>

                  {showNewScenario && (
                    <form
                      onSubmit={createScenario}
                      className="space-y-2.5 pt-2 border-t border-[var(--border-hairline)]"
                    >
                      <input
                        required
                        placeholder="Название сценария"
                        value={scTitle}
                        onChange={(e) => setScTitle(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs"
                      />
                      <input
                        required
                        placeholder="Продукт или услуга"
                        value={scProduct}
                        onChange={(e) => setScProduct(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs"
                      />
                      <input
                        required
                        placeholder="Целевая аудитория"
                        value={scAudience}
                        onChange={(e) => setScAudience(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs"
                      />
                      <textarea
                        required
                        rows={2}
                        placeholder="Контекст сделки или возражения..."
                        value={scDesc}
                        onChange={(e) => setScDesc(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs"
                      />
                      <button
                        type="submit"
                        className="w-full py-2 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-medium cursor-pointer"
                      >
                        Сохранить сценарий
                      </button>
                    </form>
                  )}

                  {scenarios.length === 0 ? (
                    <p className="text-xs text-[var(--text-secondary)]">
                      Создайте сценарий под ваш реальный продукт или услугу.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {scenarios.map((s) => (
                        <div
                          key={s.id}
                          className={`flex items-center justify-between p-2.5 rounded-xl border text-xs ${
                            selectedScenarioId === s.id
                              ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                              : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedScenarioId(
                                selectedScenarioId === s.id ? "" : s.id
                              )
                            }
                            className="text-left flex-1 min-w-0 cursor-pointer"
                          >
                            <div className="font-medium truncate">
                              {s.title}
                            </div>
                            <div className="text-[11px] text-[var(--text-secondary)] truncate">
                              {s.productOrRole}
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteScenario(s.id)}
                            className="p-1 text-[var(--text-secondary)] hover:text-red-500 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AuthGate>
  );
}
