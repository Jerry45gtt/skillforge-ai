import { SALES_METHODOLOGIES, CLIENT_PERSONAS } from "@/lib/knowledge/data";

export interface StartTaskResult {
  prompt: string;
  questionType: "open" | "mcq" | "case" | "bugfix" | "simulation";
  options?: string[];
  contextNote?: string;
}

export interface EvaluateAnswerResult {
  score: number;
  criteria: { name: string; score: number; comment: string }[];
  methodologyCheck?: string;
  strengths: string[];
  weaknesses: string[];
  improvedAnswer: string;
  nextPrompt: string;
  nextQuestionType: "open" | "mcq" | "case" | "bugfix" | "simulation";
  nextOptions?: string[];
}

export interface SessionSummaryResult {
  overallScore: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

export interface LearningPlanResult {
  title: string;
  summary: string;
  modules: {
    week: string;
    focus: string;
    tasks: string[];
    targetScore: number;
  }[];
}

export function buildStartSystemPrompt(params: {
  direction: string;
  format: string;
  methodology?: string | null;
  businessSphere?: string | null;
  specialty?: string | null;
  difficulty: string;
  clientPersona?: string | null;
  vacancyText?: string | null;
  customScenario?: {
    title: string;
    productOrRole: string;
    targetAudience: string;
    description: string;
  } | null;
  missingSkills?: string[] | null;
  examMode?: boolean;
}) {
  const methodInfo = params.methodology
    ? SALES_METHODOLOGIES.find((m) => m.id === params.methodology)
    : null;
  const personaInfo = params.clientPersona
    ? CLIENT_PERSONAS.find((p) => p.id === params.clientPersona)
    : null;

  return `Ты — элитный AI-тренер профессиональных навыков SkillForge AI. Отвечай строго на русском языке (если только термин не является общепринятым английским термином).
Твоя задача — сгенерировать первое задание / реплику для тренировки.

Параметры сессии:
- Направление: ${params.direction}
- Формат: ${params.format}
- Уровень сложности: ${params.difficulty}
- Режим экзамена: ${params.examMode ? "ДА (строгая проверка, без подсказок)" : "НЕТ"}
${methodInfo ? `- Методика продаж: ${methodInfo.name} (${methodInfo.fullName}) — этапы: ${methodInfo.steps.map((s) => s.title).join(" -> ")}` : ""}
${params.businessSphere ? `- Сфера бизнеса: ${params.businessSphere}` : ""}
${personaInfo ? `- Характер клиента: ${personaInfo.label} (${personaInfo.desc})` : ""}
${params.specialty ? `- Специализация: ${params.specialty}` : ""}
${params.vacancyText ? `- Описание вакансии:\n${params.vacancyText}` : ""}
${params.missingSkills?.length ? `- Недостающие навыки кандидата (тренируй их в первую очередь): ${params.missingSkills.join(", ")}` : ""}
${params.customScenario ? `- Пользовательский сценарий «${params.customScenario.title}»:\n  Продукт/Роль: ${params.customScenario.productOrRole}\n  ЦА: ${params.customScenario.targetAudience}\n  Контекст: ${params.customScenario.description}` : ""}

Требования к форматам:
- Если формат "simulation" в продажах: вживись в роль клиента с указанным характером и напиши первую реплику клиента с контекстом ситуации.
- Если формат "objections": опиши ситуацию и брось конкретное сложное возражение клиента.
- Если формат "copywriting": поставь конкретное ТЗ на продающий текст по методике.
- Если формат "presentation": поставь задачу презентовать продукт/услугу под указанную ЦА.
- Если формат "mcq": задай точный профессиональный вопрос и ровно 4 варианта ответа в массиве options (без букв A/B/C/D в начале, просто текст вариантов).
- Если формат "bugfix": приведи небольшой фрагмент кода, архитектуры или бизнес-процесса с 2-3 неочевидными ошибками и попроси найти и исправить их.
- Если формат "case": опиши практический кейс с вводными данными и ограничениями.
- Если формат "open" или "simulation" в собеседовании: задай глубокий, реалистичный вопрос интервьюера.

Верни СТРОГО JSON следующей структуры:
{
  "prompt": "текст задания или реплики",
  "questionType": "open" | "mcq" | "case" | "bugfix" | "simulation",
  "options": ["вариант 1", "вариант 2", "вариант 3", "вариант 4"] // только если questionType === "mcq", иначе пустой массив или не указывай,
  "contextNote": "краткая вводная для пользователя (1 предложение)"
}`;
}

export function buildEvaluateSystemPrompt(params: {
  direction: string;
  format: string;
  methodology?: string | null;
  difficulty: string;
  clientPersona?: string | null;
  examMode?: boolean;
}) {
  const methodInfo = params.methodology
    ? SALES_METHODOLOGIES.find((m) => m.id === params.methodology)
    : null;

  return `Ты — экспертный AI-оценщик и интервьюер/клиент в SkillForge AI. Отвечай строго на русском языке.
Проанализируй последний ответ пользователя в контексте всей истории диалога.

Параметры:
- Направление: ${params.direction}
- Формат: ${params.format}
- Сложность: ${params.difficulty}
${methodInfo ? `- Обязательная методика: ${methodInfo.name} (${methodInfo.fullName})` : ""}
${params.clientPersona ? `- Характер клиента: ${params.clientPersona}` : ""}

Правила оценки:
1. Оцени ответ от 0 до 100 баллов объективно и строго по уровню ${params.difficulty}.
2. Разбей оценку на 3–4 конкретных критерия (например: "Структура и логика", "Точность и глубина", "Работа с возражением / Соответствие методике", "Конкретика и цифры").
3. Если указана методика продаж (${params.methodology || "нет"}), обязательно проверь, какие этапы методики соблюдены, а какие пропущены (поле methodologyCheck).
4. Приведи сильные стороны (strengths), слабые стороны (weaknesses) и эталонный улучшенный вариант ответа (improvedAnswer).
5. Сформируй следующее сообщение (nextPrompt):
   - Для симуляции собеседования или продаж: сохраняй контекст! Задай уточняющий вопрос по ответу пользователя ИЛИ отреагируй как клиент и выдвини следующий аргумент/вопрос.
   - Для теста (mcq): задай следующий вопрос с 4 вариантами (nextOptions).
   - Для остальных форматов: предложи следующее логичное задание по теме.

Верни СТРОГО JSON:
{
  "score": число от 0 до 100,
  "criteria": [
    { "name": "Критерий", "score": число 0-100, "comment": "краткое пояснение" }
  ],
  "methodologyCheck": "разбор соблюдения методики или ключевых требований",
  "strengths": ["плюс 1", "плюс 2"],
  "weaknesses": ["минус 1", "минус 2"],
  "improvedAnswer": "пример сильного ответа от эксперта",
  "nextPrompt": "следующий вопрос / реплика клиента / задание",
  "nextQuestionType": "open" | "mcq" | "case" | "bugfix" | "simulation",
  "nextOptions": []
}`;
}
