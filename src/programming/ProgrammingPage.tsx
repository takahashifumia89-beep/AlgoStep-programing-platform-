import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, ExternalLink, Play } from "lucide-react";
import { apiError } from "../accountApi";
import { useCourseProgress } from "./useCourseProgress";
import type { CabinetRoute } from "../routes";
import { workspaceItems, type CoursePage } from "../workspaceNavigation";
import { field, readLocal, writeLocal } from "../ui";
import { L, useLocale } from "./locale";
import AlgorithmLab from "./AlgorithmLab";
import LanguageQuiz from "./LanguageQuiz";
import { questions, skills, trackNotes, tracks, units } from "./course";
import { lessonDetails } from "./lessonDetails";
import { exercises } from "./practice";
import "./programming.css";

type Progress = ReturnType<typeof useCourseProgress>["progress"];
export default function ProgrammingPage({ userId, locale, page, view, onSection, renderWorkshop }: {
  userId?: string; locale: number; page: CoursePage; view?: CabinetRoute;
  onSection: (page: CoursePage) => void;
  renderWorkshop: (route: CabinetRoute) => ReactNode;
}) {
  const { t } = useLocale();
  const { progress, record, ready, error, retry, importGuest, saving } = useCourseProgress(userId);
  const heading = workspaceItems.find(([id]) => id === page)?.[2][locale];
  const sections = useRef<HTMLElement>(null);
  const navigate = (next: CoursePage) => {
    onSection(next);
    sections.current?.focus({ preventScroll: true });
  };

  const details = (route: CabinetRoute, title: string, children: ReactNode) =>
    <details key={route} className="algo-card" open={(route !== "problems" && view === route) || undefined}>
      <summary className="cursor-pointer font-semibold">{title}</summary>
      <div className="mt-4">{children}</div>
    </details>;

  return (
    <main ref={sections} tabIndex={-1} className="algo-page algo-content algo-stack">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{heading}</h1>
      {!!error && <p role="alert" className="text-danger">{apiError(error, locale)} <button onClick={retry}>{t(L("Повторить", "Retry", "Қайталау"))}</button></p>}
      {userId && (!ready || saving) && !error && <p role="status" className="algo-subtle">{t(L("Синхронизация с аккаунтом…", "Syncing with your account…", "Тіркелгімен синхрондалуда…"))}</p>}
      {page === "skills" && <>
        {ready && <SkillMap progress={progress} signedIn={!!userId}/>}
        {importGuest && <button onClick={importGuest}>{t(L("Перенести гостевой прогресс в аккаунт", "Import guest progress into this account", "Қонақ прогресін тіркелгіге көшіру"))}</button>}
        {userId && renderWorkshop("progress")}
      </>}
      {page === "lessons" && <>
        <section className="algo-card algo-stack">
          <h2 className="font-semibold">{t(L("Маршрут по алгоритмам", "Algorithm roadmap", "Алгоритмдер жолы"))}</h2>
          <ol className="grid gap-3 sm:grid-cols-4">
            {([
              ["/programming?section=practice&task=3", L("Найти максимум", "Find the maximum", "Максимумды табу")],
              ["/programming?section=lab", L("Линейный и двоичный поиск", "Linear and binary search", "Сызықтық және екілік іздеу")],
              ["/programming?section=lab&mode=sort&pair=advanced", L("Сортировки и быстрая сортировка", "Sorting and quicksort", "Сұрыптау және жылдам сұрыптау")],
              ["/cabinet/visual", L("Обход графов и поиск пути", "Graph traversal and paths", "Графтарды аралау және жол іздеу")],
            ] as const).map(([href, label], i) => <li key={href}><a className="block rounded-xl border border-line p-3 text-accent" href={href}>{i + 1}. {t(label)}</a></li>)}
          </ol>
        </section>
        <Lessons progress={progress.lessons} onComplete={value => record({ kind: "lesson", value })} onPractise={() => navigate("practice")}/>
        {details("learn", t(L("Теория алгоритмов", "Algorithm theory", "Алгоритм теориясы")), renderWorkshop("learn"))}
      </>}
      {page === "test" && <>
        <LanguageQuiz />
        <Diagnostic onComplete={value => record({ kind: "assessment", value })} onResults={() => navigate("skills")}/>
        {details("quiz", t(L("Тест по алгоритмам", "Algorithm exam", "Алгоритм тесті")), renderWorkshop("quiz"))}
      </>}
      {page === "practice" && <>
        {renderWorkshop("problems")}
        {details("problems", t(L("Дополнительные упражнения JavaScript", "Extra JavaScript exercises", "Қосымша JavaScript жаттығулары")),
          <Practice onComplete={value => record({ kind: "practice", value })}/>)}
      </>}
      {page === "lab" && <>
        <AlgorithmLab />
        {details("visual", t(L("Визуализация графов и обходов", "Graph visualization and traversal", "Графтарды және аралауды визуалдау")), renderWorkshop("visual"))}
      </>}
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
            "14 языков · 70 уроков",
            "14 languages · 70 lessons",
            "14 тіл · 70 сабақ",
          ),
        )}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold">{t(L("Язык", "Language", "Тіл"))}
          <select className={field} value={track} onChange={event => { selectTrack(Number(event.target.value)); selectUnit(0); }}>
            {tracks.map((item, index) => <option key={item.name} value={index}>{item.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">{t(L("Тема урока", "Lesson topic", "Сабақ тақырыбы"))}
          <select className={field} value={unit} onChange={event => selectUnit(Number(event.target.value))}>
            {units.map((item, index) => <option key={index} value={index}>
              {t(item.name)}{progress.includes(`${track}:${index}`) ? " ✓" : ""}
            </option>)}
          </select>
        </label>
      </div>
        <article className="algo-card algo-stack">
          <h3>
            {current.name} · {t(lesson.name)}
          </h3>
          <p>{t(lesson.explanation)}</p>
          <pre>
            <code>{current.code[unit]}</code>
          </pre>
          <p className="algo-subtle">{trackNotes[track]?.[unit] && t(trackNotes[track][unit])}</p>
        {lessonDetails[unit] && <section className="algo-stack">
          <h4 className="font-semibold">{t(L("Разбор по шагам", "Step-by-step walkthrough", "Қадамдық талдау"))}</h4>
          <ol className="list-decimal space-y-2 pl-5">{lessonDetails[unit]?.steps.map((step, index) => <li key={index}>{t(step)}</li>)}</ol>
          <div className="algo-callout"><strong>{t(L("Типичная ошибка", "Common mistake", "Жиі қате"))}</strong><p>{lessonDetails[unit] && t(lessonDetails[unit].trap)}</p></div>
          <details className="rounded-lg border border-line p-3">
            <summary className="cursor-pointer font-semibold">{t(L("Ответ для самопроверки", "Self-check answer", "Өзін тексеру жауабы"))}</summary>
            <p className="mt-2">{lessonDetails[unit] && t(lessonDetails[unit].expected)}</p>
          </details>
        </section>}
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

function SkillMap({ progress, signedIn }: { progress: Progress; signedIn: boolean }) {
  const { t } = useLocale();
  return (
    <div className="algo-stack">
      <p className="algo-subtle">
        {t(
          L(
            "60% оценки даёт последняя диагностика, 40% — задача, прошедшая все проверки по навыку. Чтение уроков учитывается отдельно.",
            "The latest diagnostic contributes 60%. The practical exercise contributes 40% once it passes every check. Reading progress is separate.",
            "Соңғы диагностика 60% береді, ал барлық тексеруден өткен тапсырма 40% береді. Оқу бөлек есептеледі.",
          ),
        )}
      </p>
      <p className="algo-subtle">{signedIn ? t(L("Прогресс курса сохраняется в аккаунте.", "Course progress is saved to your account.", "Курс прогресі тіркелгіде сақталады.")) : t(L("Гостевой прогресс хранится в этом браузере.", "Guest progress stays in this browser.", "Қонақ прогресі осы браузерде сақталады."))}</p>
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
