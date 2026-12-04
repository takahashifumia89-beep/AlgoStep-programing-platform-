import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChartNoAxesColumn,
  CircleCheck,
  ClipboardCheck,
  Code2,
  ExternalLink,
  GitCompareArrows,
  Play,
} from "lucide-react";
import type { CabinetRoute } from "../routes";
import { btn, readLocal, writeLocal } from "../ui";
import { L, useLocale } from "./locale";
import AlgorithmLab from "./AlgorithmLab";
import { questions, skills, trackNotes, tracks, units } from "./course";
import { exercises } from "./practice";
import "./programming.css";

const storageKey = "cs-algostep-progress-v1";
type Progress = {
  lessons: string[];
  assessment: number[] | null;
  practice: number[];
};
const empty: Progress = { lessons: [], assessment: null, practice: [] };
const tabs = [
  ["lessons", BookOpen, L("Уроки", "Lessons", "Сабақтар")],
  ["test", ClipboardCheck, L("Диагностика", "Diagnostic", "Диагностика")],
  ["practice", Code2, L("Практика", "Practice", "Тәжірибе")],
  ["workshop", BookOpen, L("Практикум по алгоритмам", "Algorithm workshop", "Алгоритмдер тәжірибесі")],
  ["lab", GitCompareArrows, L("Алгоритмы", "Algorithms", "Алгоритмдер")],
  [
    "skills",
    ChartNoAxesColumn,
    L("Карта навыков", "Skill map", "Дағдылар картасы"),
  ],
] as const;
type Tab = (typeof tabs)[number][0];
function currentTab(): Tab {
  const tab = new URLSearchParams(location.search).get("section");
  return tabs.find(([id]) => id === tab)?.[0] ?? "lessons";
}

function load(): Progress {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (!saved) return empty;
    return {
      lessons: Array.isArray(saved.lessons)
        ? [
            ...new Set<string>(
              saved.lessons.filter(
                (key: unknown) =>
                  typeof key === "string" && /^[0-6]:[0-2]$/.test(key),
              ),
            ),
          ]
        : [],
      practice: Array.isArray(saved.practice)
        ? [
            ...new Set<number>(
              saved.practice.filter(
                (n: unknown) => n === 0 || n === 1 || n === 2,
              ),
            ),
          ]
        : [],
      assessment:
        Array.isArray(saved.assessment) &&
        saved.assessment.length === 3 &&
        saved.assessment.every(
          (n: unknown) =>
            typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= 3,
        )
          ? saved.assessment
          : null,
    };
  } catch {
    return empty;
  }
}

export default function ProgrammingPage({ onWorkshop }: { onWorkshop: (route: CabinetRoute) => void }) {
  const { t } = useLocale();
  const [tab, setTab] = useState<Tab>(currentTab);
  const [progress, setProgress] = useState(load);
  const sections = useRef<HTMLElement>(null);
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      /* Storage may be unavailable. */
    }
  }, [progress]);
  useEffect(() => {
    const sync = () => setTab(currentTab());
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const navigate = (next: Tab) => {
    if (next !== currentTab()) {
      const url = new URL(location.href);
      if (next === "lessons") url.searchParams.delete("section");
      else url.searchParams.set("section", next);
      history.pushState(null, "", url);
    }
    setTab(next);
    sections.current?.focus({ preventScroll: true });
  };
  const complete = (key: string) =>
    setProgress((p) =>
      p.lessons.includes(key) ? p : { ...p, lessons: [...p.lessons, key] },
    );
  const practice = (index: number) =>
    setProgress((p) =>
      p.practice.includes(index)
        ? p
        : { ...p, practice: [...p.practice, index] },
    );

  return (
    <main className="algo-page work-layout site-shell mx-auto max-w-7xl px-5 py-8 lg:px-10">
      <nav className="work-rail" aria-label={t(L("Разделы курса", "Course sections", "Курс бөлімдері"))}>
        {tabs.map(([id, Icon, label]) => (
          <button className={btn} key={id} aria-current={tab === id ? "page" : undefined} onClick={() => navigate(id)}>
            <Icon size={17} />{t(label)}
          </button>
        ))}
      </nav>
      <section ref={sections} tabIndex={-1} className="algo-content algo-stack">
        <div>
          <p className="algo-subtle text-sm">{t(L("Открытый курс", "Open course", "Ашық курс"))}</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t(tabs.find(([id]) => id === tab)![2])}</h1>
        </div>
        {tab === "lessons" && (
          <Lessons
            progress={progress.lessons}
            onComplete={complete}
            onPractise={() => navigate("practice")}
          />
        )}
        {tab === "test" && (
          <Diagnostic
            onComplete={(assessment) =>
              setProgress((p) => ({ ...p, assessment }))
            }
            onResults={() => navigate("skills")}
          />
        )}
        {tab === "practice" && <Practice onComplete={practice} />}
        {tab === "lab" && <AlgorithmLab />}
        {tab === "workshop" && <div className="algo-card algo-stack">
          <p>{t(L("Пройди теорию алгоритмов, реши задачи и проверь знания. Результаты практикума сохраняются в аккаунте.", "Study algorithm theory, solve problems, and test your knowledge. Workshop results are saved to your account.", "Алгоритм теориясын оқып, есептерді шеш және біліміңді тексер. Тәжірибе нәтижелері тіркелгіде сақталады."))}</p>
          <div className="algo-row">
            <button onClick={() => onWorkshop("learn")}>{t(L("Теория алгоритмов", "Algorithm theory", "Алгоритм теориясы"))}</button>
            <button onClick={() => onWorkshop("problems")}>{t(L("22 задачи", "22 challenges", "22 есеп"))}</button>
            <button onClick={() => onWorkshop("quiz")}>{t(L("Тест по алгоритмам", "Algorithm exam", "Алгоритм тесті"))}</button>
            <button onClick={() => onWorkshop("visual")}>{t(L("Графы и обход", "Graphs and traversal", "Графтар мен аралау"))}</button>
          </div>
        </div>}
        {tab === "skills" && <SkillMap progress={progress} />}
      </section>
    </main>
  );
}

const validIndex = (value: number, length: number, fallback = 0) =>
  Number.isInteger(value) && value >= 0 && value < length ? value : fallback;

function Lessons({
  progress,
  onComplete,
  onPractise,
}: {
  progress: string[];
  onComplete: (key: string) => void;
  onPractise: () => void;
}) {
  const { t } = useLocale();
  const [track, selectTrack] = useState(() => validIndex(readLocal("algostep-track", 1), tracks.length, 1));
  const [unit, selectUnit] = useState(() => validIndex(Number(new URLSearchParams(location.search).get("unit") ?? readLocal("algostep-unit", 0)), units.length));
  useEffect(() => {
    writeLocal("algostep-track", track);
    writeLocal("algostep-unit", unit);
    if (new URLSearchParams(location.search).has("unit")) {
      const url = new URL(location.href);
      url.searchParams.set("unit", String(unit));
      history.replaceState(null, "", url);
    }
  }, [track, unit]);
  const current = tracks[track];
  const lesson = units[unit];
  const key = `${track}:${unit}`;
  return (
    <div className="algo-stack">
      <p className="algo-subtle">
        {t(
          L(
            "7 языков · 21 урок · от типов до обработки коллекций",
            "7 languages · 21 lessons · from types to collections",
            "7 тіл · 21 сабақ · типтерден жинақтарға дейін",
          ),
        )}
      </p>
      <div
        className="algo-row"
        aria-label={t(
          L(
            "Языки программирования",
            "Programming languages",
            "Бағдарламалау тілдері",
          ),
        )}
      >
        {tracks.map((item, i) => (
          <button
            aria-pressed={track === i}
            onClick={() => {
              selectTrack(i);
              selectUnit(0);
            }}
            key={item.name}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className="algo-lesson">
        <div className="algo-unit-list">
          {units.map((item, i) => (
            <button
              key={i}
              aria-pressed={unit === i}
              onClick={() => selectUnit(i)}
            >
              <span className="algo-index">0{i + 1}</span>
              {t(item.name)}
              {progress.includes(`${track}:${i}`) && <CircleCheck size={17} />}
            </button>
          ))}
        </div>
        <article className="algo-card algo-stack">
          <h3>
            {current.name} · {t(lesson.name)}
          </h3>
          <p>{t(lesson.explanation)}</p>
          <pre>
            <code>{current.code[unit]}</code>
          </pre>
          <p className="algo-subtle">{t(trackNotes[track][unit])}</p>
          <div className="algo-callout">
            <strong>
              {t(L("Попробуй сам", "Try it yourself", "Өзің байқап көр"))}
            </strong>
            <p>{t(lesson.exercise)}</p>
          </div>
          <div className="algo-row">
            <button
              className="algo-primary"
              disabled={progress.includes(key)}
              onClick={() => onComplete(key)}
            >
              {progress.includes(key)
                ? t(L("Материал изучен", "Marked as read", "Материал оқылды"))
                : t(
                    L(
                      "Отметить как изученное",
                      "Mark as read",
                      "Оқылды деп белгілеу",
                    ),
                  )}
            </button>
            {unit < units.length - 1 ? (
              <button onClick={() => selectUnit(unit + 1)}>
                {t(L("Следующий урок", "Next lesson", "Келесі сабақ"))}
                <ArrowRight size={17} />
              </button>
            ) : (
              <button onClick={onPractise}>
                {t(L("Перейти к практике", "Open practice", "Тәжірибеге өту"))}
                <ArrowRight size={17} />
              </button>
            )}
            <a href={current.url} target="_blank" rel="noreferrer">
              {current.source}
              <ExternalLink size={15} />
            </a>
          </div>
        </article>
      </div>
    </div>
  );
}

function Diagnostic({
  onComplete,
  onResults,
}: {
  onComplete: (scores: number[]) => void;
  onResults: () => void;
}) {
  const { t } = useLocale();
  const [answers, setAnswers] = useState<Record<number, number>>(() => {
    const saved = readLocal<Record<number, number>>("algostep-diagnostic-answers", {});
    return Object.fromEntries(questions.flatMap((question, index) => {
      const answer = saved[index];
      return validIndex(answer, question.choices.length, -1) === -1 ? [] : [[index, answer]];
    }));
  });
  const [checked, setChecked] = useState(() =>
    Object.keys(answers).length === questions.length && readLocal<boolean>("algostep-diagnostic-submitted", false));
  const [cursor, setCursor] = useState(0);
  useEffect(() => {
    writeLocal("algostep-diagnostic-answers", answers);
    writeLocal("algostep-diagnostic-submitted", checked);
  }, [answers, checked]);
  const question = questions[cursor];
  const count = Object.keys(answers).length;
  const score = questions.filter((q, i) => answers[i] === q.correct).length;
  function submit() {
    if (count !== questions.length) return;
    setChecked(true);
    onComplete(
      skills.map(
        (_, skill) =>
          questions.filter(
            (q, i) => q.skill === skill && q.correct === answers[i],
          ).length,
      ),
    );
  }
  return (
    <div className="algo-card algo-stack algo-assessment">
      <p className="algo-subtle">
        {t(
          L(
            "Прочитай код, подбери граничный случай и выбери подходящий алгоритм. После сдачи разберём каждый ответ.",
            "Trace the code, pick an edge case and choose an algorithm. Submit to review every answer.",
            "Кодты талда, шекаралық жағдайды және сәйкес алгоритмді таңда. Тапсырған соң әр жауапты талда.",
          ),
        )}
      </p>
      <div
        className="algo-row algo-steps"
        aria-label={t(L("Вопросы", "Questions", "Сұрақтар"))}
      >
        {questions.map((_, i) => (
          <button
            key={i}
            aria-current={cursor === i ? "step" : undefined}
            className={Object.hasOwn(answers, i) ? "answered" : ""}
            onClick={() => setCursor(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <fieldset disabled={checked} className="algo-stack">
        <legend className="algo-subtle">
          {t(skills[question.skill])} · {cursor + 1}/{questions.length}
        </legend>
        <h3>{t(question.prompt)}</h3>
        {"code" in question && (
          <pre>
            <code>{question.code}</code>
          </pre>
        )}
        {question.choices.map((choice, i) => (
          <label key={choice} className="algo-choice">
            <input
              type="radio"
              name={`answer-${cursor}`}
              checked={answers[cursor] === i}
              onChange={() => setAnswers({ ...answers, [cursor]: i })}
            />
            {choice}
          </label>
        ))}
      </fieldset>
      {checked && (
        <div className="algo-callout">
          <strong>
            {answers[cursor] === question.correct
              ? t(L("Верно", "Correct", "Дұрыс"))
              : t(L("Правильный ответ", "Correct answer", "Дұрыс жауап"))}{" "}
            · {question.choices[question.correct]}
          </strong>
          <p>{t(question.why)}</p>
        </div>
      )}
      <div className="algo-row">
        <button disabled={cursor === 0} onClick={() => setCursor(cursor - 1)}>
          {t(L("Назад", "Back", "Артқа"))}
        </button>
        <button
          disabled={cursor === questions.length - 1}
          onClick={() => setCursor(cursor + 1)}
        >
          {t(L("Дальше", "Next", "Келесі"))}
        </button>
        {checked ? (
          <>
            <button className="algo-primary" onClick={onResults}>
              {t(
                L(
                  "Открыть карту навыков",
                  "Open skill map",
                  "Дағдылар картасын ашу",
                ),
              )}
            </button>
            <button
              onClick={() => {
                setCursor(0);
                setChecked(false);
                setAnswers({});
              }}
            >
              {t(L("Новая попытка", "Try again", "Қайта өту"))}
            </button>
          </>
        ) : (
          <button
            className="algo-primary"
            disabled={count !== questions.length}
            onClick={submit}
          >
            {t(L("Проверить ответы", "Submit answers", "Жауаптарды тексеру"))}
          </button>
        )}
      </div>
      <p role="status">
        {checked
          ? t(
              L(
                `Результат: ${score}/${questions.length}`,
                `Score: ${score}/${questions.length}`,
                `Нәтиже: ${score}/${questions.length}`,
              ),
            )
          : t(
              L(
                `Отвечено: ${count}/${questions.length}`,
                `Answered: ${count}/${questions.length}`,
                `Жауап: ${count}/${questions.length}`,
              ),
            )}
      </p>
    </div>
  );
}

function Practice({ onComplete }: { onComplete: (index: number) => void }) {
  const { t } = useLocale();
  const [exercise, setExercise] = useState(0);
  const [drafts, setDrafts] = useState<Record<number, string>>(() => readLocal("algostep-lab-drafts", {}));
  useEffect(() => writeLocal("algostep-lab-drafts", drafts), [drafts]);
  const [result, setResult] = useState<{ cases?: boolean[]; error?: string }>();
  const [busy, setBusy] = useState(false);
  const pending = useRef<{ worker: Worker; timer: number } | null>(null);
  function stop() {
    const job = pending.current;
    if (!job) return;
    window.clearTimeout(job.timer);
    job.worker.terminate();
    pending.current = null;
  }
  useEffect(() => stop, []);
  const current = exercises[exercise];
  const source =
    drafts[exercise] ??
    `function solve(values${exercise === 2 ? ", target" : ""}) {\n  \n}\n`;
  function run() {
    if (pending.current) return;
    setBusy(true);
    setResult(undefined);
    const finish = (data: { cases?: boolean[]; error?: string }) => {
      stop();
      setBusy(false);
      setResult(data);
      if (
        data.cases?.length === current.cases.length &&
        data.cases.every(Boolean)
      )
        onComplete(exercise);
    };
    try {
      const worker = new Worker(
        new URL("./runner.worker.ts", import.meta.url),
        { type: "module" },
      );
      pending.current = {
        worker,
        timer: window.setTimeout(
          () =>
            finish({
              error: t(
                L(
                  "Истекло время выполнения.",
                  "Execution timed out.",
                  "Орындау уақыты аяқталды.",
                ),
              ),
            }),
          5000,
        ),
      };
      worker.onmessage = ({ data }) => finish(data);
      worker.onerror = () =>
        finish({
          error: t(
            L(
              "Среда выполнения недоступна.",
              "The runner is unavailable.",
              "Орындау ортасы қолжетімсіз.",
            ),
          ),
        });
      worker.postMessage({ source, exercise });
    } catch {
      finish({
        error: t(
          L(
            "Среда выполнения недоступна.",
            "The runner is unavailable.",
            "Орындау ортасы қолжетімсіз.",
          ),
        ),
      });
    }
  }
  return (
    <div className="algo-stack">
      <div className="algo-row">
        {exercises.map((item, i) => (
          <button
            key={i}
            disabled={busy}
            aria-pressed={exercise === i}
            onClick={() => {
              setExercise(i);
              setResult(undefined);
            }}
          >
            {t(item.name)}
          </button>
        ))}
      </div>
      <article className="algo-card algo-stack">
        <h3>{t(current.name)}</h3>
        <p>{t(current.brief)}</p>
        <label className="algo-stack">
          JavaScript · solve()
          <textarea
            spellCheck={false}
            maxLength={12000}
            value={source}
            disabled={busy}
            onChange={(event) => {
              setDrafts({ ...drafts, [exercise]: event.target.value });
              setResult(undefined);
            }}
          />
        </label>
        <div className="algo-row">
          <button
            className="algo-primary"
            onClick={run}
            disabled={busy || !source.trim()}
          >
            <Play size={17} />
            {t(L("Запустить проверки", "Run checks", "Тексеруді іске қосу"))}
          </button>
          {busy && (
            <button
              onClick={() => {
                stop();
                setBusy(false);
              }}
            >
              {t(L("Остановить", "Stop", "Тоқтату"))}
            </button>
          )}
        </div>
        {result?.error && <p role="alert">{result.error}</p>}
        <ul className="algo-cases" aria-live="polite">
          {current.cases.map(({ args, expected }, i) => (
            <li key={i}>
              <code>
                {JSON.stringify(args)} → {String(expected)}
              </code>
              {result?.cases && (
                <strong className={result.cases[i] ? "pass" : "fail"}>
                  {result.cases[i]
                    ? t(L("Прошёл", "Passed", "Өтті"))
                    : t(L("Не прошёл", "Failed", "Өтпеді"))}
                </strong>
              )}
            </li>
          ))}
        </ul>
      </article>
    </div>
  );
}

function SkillMap({ progress }: { progress: Progress }) {
  const { t } = useLocale();
  return (
    <div className="algo-stack">
      <p className="algo-subtle">
        {t(
          L(
            "60% оценки даёт последняя диагностика, 40% — задача, прошедшая все проверки по навыку. Чтение уроков учитывается отдельно. Прогресс хранится в этом браузере.",
            "The latest diagnostic contributes 60%. The practical exercise contributes 40% once it passes every check. Reading progress is separate. Your progress stays in this browser.",
            "Соңғы диагностика 60% береді, ал барлық тексеруден өткен тапсырма 40% береді. Оқу бөлек есептеледі. Прогресс осы браузерде сақталады.",
          ),
        )}
      </p>
      <div className="algo-grid three">
        {skills.map((skill, index) => {
          const assessment = progress.assessment?.[index];
          const passed = progress.practice.includes(index);
          const score = (assessment ?? 0) * 20 + (passed ? 40 : 0);
          const measured = assessment !== undefined || passed;
          return (
            <article className="algo-card algo-stack" key={index}>
              <h3 id={`algo-skill-${index}`}>{t(skill)}</h3>
              <strong className="algo-score">
                {measured ? `${score}%` : "—"}
              </strong>
              <progress
                aria-labelledby={`algo-skill-${index}`}
                value={score}
                max={100}
              />
              <dl className="algo-evidence">
                <div>
                  <dt>{t(L("Диагностика", "Diagnostic", "Диагностика"))}</dt>
                  <dd>{assessment === undefined ? "—" : `${assessment}/3`}</dd>
                </div>
                <div>
                  <dt>{t(L("Практика", "Practice", "Тәжірибе"))}</dt>
                  <dd>
                    {passed
                      ? t(L("Подтверждена", "Verified", "Расталды"))
                      : "—"}
                  </dd>
                </div>
              </dl>
            </article>
          );
        })}
      </div>
      <p>
        {t(
          L(
            "Изучено материалов",
            "Lessons marked as read",
            "Оқылған материалдар",
          ),
        )}{" "}
        <strong>
          {progress.lessons.length} / {tracks.length * units.length}
        </strong>
      </p>
    </div>
  );
}
