export interface SalesMethodology {
  id: string;
  name: string;
  fullName: string;
  tagline: string;
  steps: { letter: string; title: string; description: string }[];
  bestFor: string[];
  example: string;
}

export const SALES_METHODOLOGIES: SalesMethodology[] = [
  {
    id: "PAS",
    name: "PAS",
    fullName: "Problem — Agitate — Solve",
    tagline: "Фокус на боли клиента, её усилении и точном решении",
    steps: [
      { letter: "P", title: "Problem (Проблема)", description: "Чётко назовите конкретную боль клиента." },
      { letter: "A", title: "Agitate (Усиление)", description: "Покажите цену бездействия: потери времени, денег или нервов." },
      { letter: "S", title: "Solve (Решение)", description: "Представьте ваш продукт как прямой способ устранить боль." },
    ],
    bestFor: ["Холодные письма", "Отработка возражений", "Лендинги", "B2B-созвоны"],
    example:
      "Теряете 30% лидов из-за долгого ответа менеджеров? Пока заявка ждёт 2 часа, клиент уже покупает у конкурента. Автоворонка отвечает за 15 секунд и повышает конверсию на 24%.",
  },
  {
    id: "AIDA",
    name: "AIDA",
    fullName: "Attention — Interest — Desire — Action",
    tagline: "Классическая воронка вовлечения от внимания к действию",
    steps: [
      { letter: "A", title: "Attention (Внимание)", description: "Сильный заголовок или хук, пробивающий баннерную слепоту." },
      { letter: "I", title: "Interest (Интерес)", description: "Релевантные факты, цифры или инсайт для аудитории." },
      { letter: "D", title: "Desire (Желание)", description: "Трансформация характеристик в измеримую выгоду и результат." },
      { letter: "A", title: "Action (Действие)", description: "Понятный и низкобарьерный следующий шаг (CTA)." },
    ],
    bestFor: ["Презентации", "Реклама", "Коммерческие предложения"],
    example:
      "Сократите затраты на логистику на 18% за первый квартал. Наш алгоритм строит маршруты с учётом пробок и окна доставки. Подключите тестовый доступ на 14 дней без привязки карты.",
  },
  {
    id: "BAB",
    name: "BAB",
    fullName: "Before — After — Bridge",
    tagline: "Контраст между текущим состоянием и желаемым будущим",
    steps: [
      { letter: "B", title: "Before (До)", description: "Опишите текущую рутину и ограничения клиента." },
      { letter: "A", title: "After (После)", description: "Нарисуйте картину будущего без этой проблемы." },
      { letter: "B", title: "Bridge (Мост)", description: "Покажите, как ваш продукт переносит из «До» в «После»." },
    ],
    bestFor: ["SaaS-демо", "Email-цепочки", "Консалтинг"],
    example:
      "Сейчас отчётность собирается вручную в 6 таблицах к пятнице. Представьте, что в 9:00 понедельника дашборд уже готов сам. Наш коннектор объединяет CRM и склад за 10 минут.",
  },
  {
    id: "4P",
    name: "4P",
    fullName: "Picture — Promise — Prove — Push",
    tagline: "Визуализация результата, обещание, доказательства и призыв",
    steps: [
      { letter: "P", title: "Picture (Картина)", description: "Яркий образ результата, которого достигнет клиент." },
      { letter: "P", title: "Promise (Обещание)", description: "Конкретное измеримое обязательство." },
      { letter: "P", title: "Prove (Доказательство)", description: "Кейсы, цифры, отзывы, гарантии." },
      { letter: "P", title: "Push (Толчок)", description: "Призыв к действию с ограничением или бонусом." },
    ],
    bestFor: ["Сложные B2B-сделки", "Лендинги", "Питчи"],
    example:
      "Представьте отдел продаж, где каждый звонок транскрибируется и оценивается автоматически. Мы гарантируем рост конверсии от 12% за месяц — подтверждено 45 кейсами в финтехе. Запишитесь на аудит до пятницы.",
  },
  {
    id: "4U",
    name: "4U",
    fullName: "Useful — Urgent — Unique — Ultra-specific",
    tagline: "Формула сильных офферов и заголовков без воды",
    steps: [
      { letter: "U1", title: "Useful (Польза)", description: "Очевидная ценность для клиента." },
      { letter: "U2", title: "Urgent (Срочность)", description: "Почему выгодно действовать или получить результат быстро." },
      { letter: "U3", title: "Unique (Уникальность)", description: "За счёт чего или какое отличие от рынка." },
      { letter: "U4", title: "Ultra-specific (Сверхконкретика)", description: "Точные цифры, сроки и измеримые параметры." },
    ],
    bestFor: ["Заголовки", "Холодные офферы", "Таргетинг"],
    example:
      "Снизьте стоимость лида в B2B на 27% за 21 день с помощью AI-скоринга трафика без увеличения рекламного бюджета.",
  },
  {
    id: "FAB",
    name: "FAB",
    fullName: "Features — Advantages — Benefits",
    tagline: "Перевод технических свойств продукта на язык выгоды клиента",
    steps: [
      { letter: "F", title: "Features (Свойство)", description: "Что есть в продукте (факт)." },
      { letter: "A", title: "Advantages (Преимущество)", description: "Как это работает лучше аналогов." },
      { letter: "B", title: "Benefits (Выгода)", description: "Что конкретно получает клиент (деньги, время, статус, безопасность)." },
    ],
    bestFor: ["Презентация товара", "Технологические продукты", "Ритейл"],
    example:
      "Ноутбук весит всего 980 г (свойство), корпус из магниевого сплава выдерживает перелёты без чехла (преимущество), поэтому вы работаете в командировках без лишней нагрузки на спину (выгода).",
  },
  {
    id: "ACCA",
    name: "ACCA",
    fullName: "Awareness — Comprehension — Conviction — Action",
    tagline: "Рациональное убеждение через понимание и аргументацию",
    steps: [
      { letter: "A", title: "Awareness (Осведомлённость)", description: "Осознание проблемы или возможности." },
      { letter: "C", title: "Comprehension (Понимание)", description: "Объяснение механики и причин." },
      { letter: "C", title: "Conviction (Убеждение)", description: "Факты и логика, снимающие сомнения." },
      { letter: "A", title: "Action (Действие)", description: "Чёткий шаг к внедрению." },
    ],
    bestFor: ["Аналитические клиенты", "Enterprise-продажи", "Медицина/Право/Финтех"],
    example:
      "80% утечек происходят через забытые тестовые доступы. Наш сканер проверяет права каждые 5 минут и блокирует аномалии — за год у 120 клиентов ноль инцидентов. Запустите бесплатный скан сейчас.",
  },
  {
    id: "PASTOR",
    name: "PASTOR",
    fullName: "Problem — Amplify — Story — Transformation — Offer — Response",
    tagline: "Глубокий сторителлинг для дорогих продуктов и услуг",
    steps: [
      { letter: "P", title: "Problem", description: "Формулировка проблемы." },
      { letter: "A", title: "Amplify", description: "Последствия игнорирования." },
      { letter: "S", title: "Story", description: "История похожего клиента." },
      { letter: "T", title: "Transformation", description: "Трансформация и результат." },
      { letter: "O", title: "Offer", description: "Детальное предложение." },
      { letter: "R", title: "Response", description: "Запрос отклика / CTA." },
    ],
    bestFor: ["Длинные продающие тексты", "Высокий чек", "Консалтинг и обучение"],
    example:
      "Когда онлайн-школа упёрлась в потолок выручки, рост стоимости клика съел всю маржу. Наш клиент Михаил перестроил воронку на автовебинары с персонализацией и вырос с 1.2 до 3.8 млн ₽ за 2 месяца.",
  },
  {
    id: "QUEST",
    name: "QUEST",
    fullName: "Qualify — Understand — Educate — Stimulate — Transition",
    tagline: "Квалификация клиента и мягкий перевод в сделку через обучение",
    steps: [
      { letter: "Q", title: "Qualify", description: "Отбор целевого клиента в первом предложении." },
      { letter: "U", title: "Understand", description: "Демонстрация глубокого понимания контекста." },
      { letter: "E", title: "Educate", description: "Инсайт или обучение новому подходу." },
      { letter: "S", title: "Stimulate", description: "Эмоциональный импульс к решению." },
      { letter: "T", title: "Transition", description: "Мягкий переход к следующему шагу." },
    ],
    bestFor: ["B2B-консультации", "Экспертные продажи", "Письма ЛПР"],
    example:
      "Если вы руководите отделом разработки от 20 человек, то знаете, как дорого обходится текучка мидлов. Мы выявили 3 метрики выгорания — давайте покажем на 15-минутном созвоне, как отслеживать их в Jira.",
  },
  {
    id: "SLAP",
    name: "SLAP",
    fullName: "Stop — Look — Act — Purchase",
    tagline: "Быстрое вовлечение в коротких форматах и соцсетях",
    steps: [
      { letter: "S", title: "Stop", description: "Остановите скролл нестандартным заявлением." },
      { letter: "L", title: "Look", description: "Удержите внимание ключевым преимуществом." },
      { letter: "A", title: "Act", description: "Провокация мгновенного интереса." },
      { letter: "P", title: "Purchase", description: "Быстрая покупка в 1 клик." },
    ],
    bestFor: ["Соцсети", "Короткие ролики", "E-commerce"],
    example:
      "Перестаньте переплачивать за кофе в офисе. Капсульная станция окупается за 19 дней и готовит эспрессо за 25 секунд. Закажите сегодня со скидкой 20% и бесплатной доставкой.",
  },
  {
    id: "STAR",
    name: "STAR",
    fullName: "Situation — Task — Action — Result",
    tagline: "Структурированная подача кейсов и опыта с опорой на результат",
    steps: [
      { letter: "S", title: "Situation", description: "Исходный контекст клиента или проекта." },
      { letter: "T", title: "Task", description: "Какая бизнес-задача стояла." },
      { letter: "A", title: "Action", description: "Какие действия были предприняты." },
      { letter: "R", title: "Result", description: "Измеримый бизнес-результат." },
    ],
    bestFor: ["Кейс-презентации", "Ответы на возражения", "Собеседования"],
    example:
      "Клиент из ритейла терял 40% корзин на этапе оплаты. Задачей было сократить отвал вдвое. Мы внедрили оплату в 1 касание и авто-напоминания — конверсия в оплату выросла с 58% до 84%.",
  },
  {
    id: "HSO",
    name: "HSO",
    fullName: "Hook — Story — Offer",
    tagline: "Универсальная формула контент-маркетинга и вебинаров",
    steps: [
      { letter: "H", title: "Hook (Крючок)", description: "Захватывающий факт, вопрос или противоречие." },
      { letter: "S", title: "Story (История)", description: "Живая история с эмоцией и преодолением." },
      { letter: "O", title: "Offer (Оффер)", description: "Ценное предложение с бонусом." },
    ],
    bestFor: ["Выступления", "Посты и рассылки", "Видео-питч"],
    example:
      "Почему 70% стартапов проваливают первый B2B-контракт? Год назад мы сами потеряли сделку на 4 млн из-за длинного КП на 18 слайдов. После перехода на 1-страничный оффер закрыли 5 сделок подряд.",
  },
];

export const CLIENT_PERSONAS = [
  { id: "skeptical", label: "Скептичный", desc: "Не верит обещаниям, требует факты, цифры и кейсы" },
  { id: "aggressive", label: "Агрессивный", desc: "Давит, перебивает, резко реагирует на шаблоны" },
  { id: "hesitant", label: "Сомневающийся", desc: "Боится ошибиться, откладывает решение, ищет гарантии" },
  { id: "interested", label: "Заинтересованный", desc: "Открыт к диалогу, но проверяет детали и окупаемость" },
];

export const SALES_FORMATS = [
  { id: "simulation", label: "Симуляция общения с клиентом", desc: "Живой многошаговый диалог с сохранением контекста" },
  { id: "objections", label: "Отработка возражений", desc: "Жёсткие возражения по цене, срокам и доверию" },
  { id: "copywriting", label: "Составление продающего текста", desc: "Создание текста строго по выбранной методике" },
  { id: "presentation", label: "Презентация товара или услуги", desc: "Питч ценности и закрытие на следующий шаг" },
];

export const BUSINESS_SPHERES = [
  "B2B SaaS / IT-сервисы",
  "E-commerce и ритейл",
  "EdTech и онлайн-образование",
  "Финтех и консалтинг",
  "Недвижимость и девелопмент",
  "Медицина и Beauty",
  "Маркетинговое агентство",
];

export const INTERVIEW_DIRECTIONS = [
  {
    id: "Frontend / React",
    specialties: ["React / Next.js", "TypeScript", "Web Performance", "CSS & UI Architecture"],
  },
  {
    id: "Backend / Node.js & Python",
    specialties: ["Node.js / Express / Nest", "Python / FastAPI / Django", "SQL & PostgreSQL", "System Design & Microservices"],
  },
  {
    id: "Product Management",
    specialties: ["Product Discovery", "Метрики и Unit-экономика", "Приоритизация и Roadmap", "Go-to-Market"],
  },
  {
    id: "Data & Analytics",
    specialties: ["SQL & BI", "A/B-тестирование", "Product Analytics", "Python для анализа данных"],
  },
  {
    id: "UX/UI Design",
    specialties: ["Дизайн-системы", "Продуктовые исследования", "Прототипирование и CJM", "Доступность и UI-паттерны"],
  },
  {
    id: "Marketing & Growth",
    specialties: ["Performance Marketing", "CRM и retention", "Контент и бренд", "Воронки и аналитика"],
  },
];

export const INTERVIEW_FORMATS = [
  { id: "open", label: "Свободный ответ", desc: "Развёрнутые вопросы с проверкой глубины знаний" },
  { id: "mcq", label: "Тестирование с вариантами", desc: "Точные вопросы с 4 вариантами и разбором каждого" },
  { id: "simulation", label: "Симуляция собеседования", desc: "Интервьюер задаёт уточняющие вопросы по вашим ответам" },
  { id: "case", label: "Решение практических кейсов", desc: "Реальные рабочие ситуации и бизнес-задачи" },
  { id: "bugfix", label: "Поиск и исправление ошибок", desc: "Найдите баги, уязвимости или логические ошибки в решении" },
];

export const DIFFICULTY_LEVELS = ["Junior", "Middle", "Senior", "Adaptive"] as const;
