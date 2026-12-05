import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { readLocal, writeLocal } from "../ui";
import { L, useLocale } from "./locale";
import { questions, skills } from "./course";
import { exercises } from "./practice";

const validIndex = (value: number, length: number, fallback = 0) =>
  Number.isInteger(value) && value >= 0 && value < length ? value : fallback;

export function Diagnostic({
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

export function Practice({ onComplete }: { onComplete: (index: number) => void }) {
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

