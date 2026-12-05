import SectionHeading from "../SectionHeading";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { apiError } from "../accountApi";
import { useCourseProgress } from "./useCourseProgress";
import type { CabinetRoute } from "../routes";
import { workspaceItems, type CoursePage } from "../workspaceNavigation";
import { field, readLocal, writeLocal } from "../ui";
import { L, useLocale } from "./locale";
import AlgorithmLab from "./AlgorithmLab";
import { Diagnostic, Practice } from "./SkillAssessment";
import LanguageQuiz from "./LanguageQuiz";
import { skills, trackNotes, tracks, units } from "./course";
import { bookCatalog, courseBooks, extendedLessons, extensionModules, introductionTitle } from "./extendedCourse";
import { lessonCount } from "./courseKeys";
import { lessonDetails } from "./lessonDetails";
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
      <SectionHeading kind={page} title={heading ?? ""}/>
      {!!error && <p role="alert" className="text-danger">{apiError(error, locale)} <button onClick={retry}>{t(L("Повторить", "Retry", "Қайталау"))}</button></p>}
      {userId && (!ready || saving) && !error && <p role="status" className="algo-subtle">{t(L("Синхронизация с аккаунтом…", "Syncing with your account…", "Тіркелгімен синхрондалуда…"))}</p>}
      {page === "skills" && <>
        {ready && <SkillMap progress={progress} signedIn={!!userId}/>}
        {importGuest && <button onClick={importGuest}>{t(L("Перенести гостевой прогресс в аккаунт", "Import guest progress into this account", "Қонақ прогресін тіркелгіге көшіру"))}</button>}
        <details className="algo-card">
          <summary className="cursor-pointer font-semibold">{t(L("Обновить оценку навыков", "Update skill scores", "Дағды бағасын жаңарту"))}</summary>
          <div className="mt-3 space-y-3">
            <Diagnostic onComplete={value => record({ kind: "assessment", value })} onResults={() => navigate("skills")}/>
            <Practice onComplete={value => record({ kind: "practice", value })}/>
          </div>
        </details>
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
      </>}
      {page === "practice" && <>
        {renderWorkshop("problems")}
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
  const [unit, selectUnit] = useState(() => validIndex(Number(new URLSearchParams(location.search).get("unit") ?? readLocal("algostep-unit", 0)), units.length + extendedLessons(tracks[track].name).length));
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
  const extended = extendedLessons(current.name);
  const lessons = [...units, ...extended];
  const lesson = lessons[unit];
  const extra = extended[unit - units.length];
  const book = courseBooks[current.name];
  const lessonOptions = lessons.map((item, index) => <option key={index} value={index}>
    {t(item.name)}{progress.includes(`${track}:${index}`) ? " ✓" : ""}
  </option>);
  const key = `${track}:${unit}`;
  const completed = lessons.filter((_, index) => progress.includes(`${track}:${index}`)).length;
  const nextIncomplete = lessons.findIndex((_, index) => !progress.includes(`${track}:${index}`));
  return (
    <div className="algo-stack">
      <p className="algo-subtle">
        {t(
          L(
            `${tracks.length} языков · ${lessonCount} уроков`,
            `${tracks.length} languages · ${lessonCount} lessons`,
            `${tracks.length} тіл · ${lessonCount} сабақ`,
          ),
        )}
      </p>
      <div className="algo-card algo-stack">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold">{t(L("Язык", "Language", "Тіл"))}
          <select className={field} value={track} onChange={event => { selectTrack(Number(event.target.value)); selectUnit(0); }}>
            {tracks.map((item, index) => <option key={item.name} value={index}>{item.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">{t(L("Тема урока", "Lesson topic", "Сабақ тақырыбы"))}
          <select className={field} value={unit} onChange={event => selectUnit(Number(event.target.value))}>
            <optgroup label={t(introductionTitle)}>{lessonOptions.slice(0, units.length)}</optgroup>
            {extended.length > 0 && extensionModules.map(({ title, start, end }) =>
              <optgroup key={start} label={t(title)}>{lessonOptions.slice(units.length + start, units.length + end)}</optgroup>
            )}
          </select>
        </label>
      </div>
      <div className="enkodra-track-progress">
        <div className="min-w-0">
          <label htmlFor="track-progress" className="text-sm font-semibold">
            {t(L("Изучено уроков", "Lessons studied", "Оқылған сабақтар"))} · {completed}/{lessons.length}
          </label>
          <progress id="track-progress" className="mt-1 block w-full" value={completed} max={lessons.length}/>
        </div>
        {nextIncomplete >= 0 && nextIncomplete !== unit && <button onClick={() => selectUnit(nextIncomplete)}>
          {t(L("К первому непройденному", "Go to next unread", "Алғашқы оқылмаған сабаққа"))}
        </button>}
      </div>
      </div>
        <article className="algo-card algo-stack enkodra-lesson">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h3>{current.name} · {t(lesson.name)}</h3>
            <span className="algo-subtle font-mono text-sm">{unit + 1} / {lessons.length}</span>
          </div>
          <p>{t(lesson.explanation)}</p>
          <pre>
            <code>{extra?.code ?? current.code[unit]}</code>
          </pre>
          {trackNotes[track]?.[unit] && <p className="algo-subtle">{t(trackNotes[track][unit])}</p>}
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
          {extra && <details className="rounded-lg border border-line p-3">
            <summary className="cursor-pointer font-semibold">{t(L("Вывод примера", "Example output", "Мысал нәтижесі"))}</summary>
            <pre className="mt-2">{extra.answer}</pre>
          </details>}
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
            {unit > 0 && <button onClick={() => selectUnit(unit - 1)}>
              {t(L("Предыдущий урок", "Previous lesson", "Алдыңғы сабақ"))}
            </button>}
            {unit < lessons.length - 1 ? (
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
            {book && book[1] !== current.url && <a href={book[1]} target="_blank" rel="noreferrer">
              {book[0]} <ExternalLink size={15} />
            </a>}
            <a href={bookCatalog} target="_blank" rel="noreferrer">
              Free Programming Books <ExternalLink size={15} />
            </a>
          </div>
        </article>
    </div>
  );
}

function SkillMap({ progress, signedIn }: { progress: Progress; signedIn: boolean }) {
  const { t } = useLocale();
  return (
    <div className="algo-stack">
      <p className="algo-subtle">{signedIn ? t(L("Прогресс курса сохраняется в аккаунте.", "Course progress is saved to your account.", "Курс прогресі тіркелгіде сақталады.")) : t(L("Гостевой прогресс хранится в этом браузере.", "Guest progress stays in this browser.", "Қонақ прогресі осы браузерде сақталады."))}</p>
      <>
      <p className="algo-subtle">{t(L("Оценка навыка: 60% за диагностику, 40% за практическое задание.", "Skill score: 60% diagnostic, 40% practical exercise.", "Дағды бағасы: 60% диагностика, 40% тәжірибелік тапсырма."))}</p>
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
      </>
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
