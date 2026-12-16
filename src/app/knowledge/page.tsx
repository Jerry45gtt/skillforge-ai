"use client";

import React, { useState } from "react";
import { BookOpen } from "lucide-react";
import { AuthGate } from "@/components/AuthGate";
import { INTERVIEW_FORMATS, SALES_METHODOLOGIES } from "@/lib/knowledge/data";

export default function KnowledgePage() {
  const [tab, setTab] = useState<"sales" | "interview">("sales");

  return (
    <AuthGate>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
              Теория и примеры
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              База знаний
            </h1>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={() => setTab("sales")}
              className={`px-4 py-2 rounded-lg text-xs font-medium cursor-pointer ${
                tab === "sales" ? "bg-[var(--bg-surface)] shadow-xs" : ""
              }`}
            >
              12 методик продаж
            </button>
            <button
              type="button"
              onClick={() => setTab("interview")}
              className={`px-4 py-2 rounded-lg text-xs font-medium cursor-pointer ${
                tab === "interview" ? "bg-[var(--bg-surface)] shadow-xs" : ""
              }`}
            >
              Форматы собеседований
            </button>
          </div>
        </div>

        {tab === "sales" ? (
          <div className="grid md:grid-cols-2 gap-4">
            {SALES_METHODOLOGIES.map((m) => (
              <div
                key={m.id}
                className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-mono font-bold text-lg text-[var(--accent-primary)]">
                      {m.name}
                    </div>
                    <div className="text-xs font-medium text-[var(--text-secondary)]">
                      {m.fullName}
                    </div>
                  </div>
                  <BookOpen className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                </div>

                <p className="text-sm">{m.tagline}</p>

                <div className="space-y-1.5">
                  {m.steps.map((s, i) => (
                    <div
                      key={i}
                      className="text-xs p-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)]"
                    >
                      <span className="font-mono font-bold mr-1.5">
                        {s.letter}:
                      </span>
                      <span className="font-semibold">{s.title}</span> —{" "}
                      <span className="text-[var(--text-secondary)]">
                        {s.description}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
                  <div className="font-semibold text-emerald-700 dark:text-emerald-300 mb-1">
                    Практический пример:
                  </div>
                  <p className="leading-relaxed">{m.example}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {INTERVIEW_FORMATS.map((f) => (
              <div
                key={f.id}
                className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-2"
              >
                <div className="font-semibold text-base">{f.label}</div>
                <p className="text-sm text-[var(--text-secondary)]">{f.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AuthGate>
  );
}
