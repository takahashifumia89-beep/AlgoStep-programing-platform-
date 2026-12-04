import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { L, useLocale } from "./locale";
import { trace, type Algorithm, type Step } from "./algorithms";

const searchExample = "2 5 8 12 17 23 31 44";
const sortExample = "34 12 28 11 36 24 15";
const names = {
  linear: L("Линейный поиск", "Linear search", "Сызықтық іздеу"),
  binary: L("Двоичный поиск", "Binary search", "Екілік іздеу"),
  bubble: L("Пузырьковая сортировка", "Bubble sort", "Көпіршікті сұрыптау"),
  insertion: L("Сортировка вставками", "Insertion sort", "Кірістіру сұрыптауы"),
  selection: L("Сортировка выбором", "Selection sort", "Таңдау арқылы сұрыптау"),
  quick: L("Быстрая сортировка", "Quicksort", "Жылдам сұрыптау"),
};

export default function AlgorithmLab() {
  const { t } = useLocale();
  const [mode, setMode] = useState<"search" | "sort">(() =>
    new URLSearchParams(location.search).get("mode") === "sort" ? "sort" : "search");
  const [input, setInput] = useState(() => mode === "sort" ? sortExample : searchExample);
  const [target, setTarget] = useState("23");
  const [alternate, setAlternate] = useState(() => new URLSearchParams(location.search).get("pair") === "advanced");
  const [guess, setGuess] = useState<number[] | null>(null);
  const [feedback, setFeedback] = useState("");
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(650);
  const values = useMemo(
    () =>
      input
        .trim()
        .split(/[\s,]+/)
        .map(Number),
    [input],
  );
  const valid =
    !!input.trim() &&
    values.length >= 2 &&
    values.length <= 12 &&
    values.every((n) => Number.isInteger(n) && Math.abs(n) <= 999) &&
    (mode === "sort" ||
      (!!target.trim() &&
        Number.isInteger(Number(target)) &&
        Math.abs(Number(target)) <= 999));
  const sorted = values.every((value, i) => !i || value >= values[i - 1]);
  const active = valid && (mode === "sort" || sorted);
  const algorithms: [Algorithm, Algorithm] =
    mode === "search" ? ["linear", "binary"] : alternate ? ["selection", "quick"] : ["bubble", "insertion"];
  const lanes = active
    ? algorithms.map((name) => trace(name, values, Number(target)))
    : [];
  const last = Math.max(0, ...lanes.map((lane) => lane.length - 1));
  useEffect(() => {
    if (!playing || guess || index >= last) return;
    const timer = setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 === last) setPlaying(false);
    }, speed);
    return () => clearTimeout(timer);
  }, [playing, guess, index, last, speed]);
  const reset = () => {
    setPlaying(false);
    setIndex(0);
    setGuess(null);
    setFeedback("");
  };
  const toggle = (next: typeof mode) => {
    setMode(next);
    setInput(next === "search" ? searchExample : sortExample);
    reset();
  };

  const largest = Math.max(1, ...values.filter(Number.isFinite).map(Math.abs));

  const nextExchange = lanes[0]?.findIndex((step, i) => i > index && !!step.exchange) ?? -1;
  function pick(cell: number) {
    if (!guess || nextExchange < 0 || guess.includes(cell)) return;
    const selected = [...guess, cell];
    if (selected.length < 2) { setGuess(selected); return; }
    const expected = lanes[0][nextExchange].exchange!;
    if (expected.every(i => selected.includes(i))) {
      setIndex(nextExchange);
      setGuess(null);
      setFeedback(t(L("Верно! Обмен выполнен.", "Correct! The swap is shown.", "Дұрыс! Алмасу көрсетілді.")));
    } else {
      setGuess([]);
      setFeedback(t(L("Попробуй ещё. Посмотри на условие обмена.", "Try again. Inspect the swap condition.", "Қайта көр. Алмасу шартын қара.")));
    }
  }

  function lane(name: Algorithm, step: Step, total: number, done: boolean) {
    return (
      <article className="algo-card algo-lane" key={name}>
        <h3>{t(names[name])}</h3>
        <div className="enkodra-trace-scroll" tabIndex={0}
          aria-label={t(L("Массив и индексы", "Array elements and indices", "Массив пен индекстер"))}>
          <div className="enkodra-trace" style={{ minWidth: `${step.values.length * 2.9 + 1}rem` }}>
            {step.values.map((n, i) => (
              <div className="enkodra-trace-column" key={i}
                data-current={step.active.includes(i) || step.found === i}
                data-swap={step.exchange?.includes(i) ?? false}
                data-outside={!!step.range && (i < step.range[0] || i > step.range[1])}>
                <div className="enkodra-trace-meter" aria-hidden="true"><i style={{ height: `${12 + 86 * Math.abs(n) / largest}%` }}/></div>
                {guess && name === algorithms[0]
                  ? <button className="enkodra-trace-cell" aria-pressed={guess.includes(i)}
                      aria-label={String(n) + " · " + i} onClick={() => pick(i)}>{n}<small>{i}</small></button>
                  : <span className="enkodra-trace-cell">{n}<small>{i}</small></span>}
              </div>
            ))}
          </div>
        </div>
        <pre aria-label={t(L("Псевдокод", "Pseudocode", "Псевдокод"))}>
          {(mode === "search"
            ? ["index ← " + (name === "binary" ? "middle(low, high)" : "low"), "compare values[index] and target", "finish with index or −1"]
            : [name === "quick" ? "choose a pivot and partition" : name === "selection" ? "find the minimum in the remaining range" : "compare neighboring values", "swap values[i] and values[j]", "finish when the array is ordered"]
          ).map((line, i) => <code key={line} className={"block " + (i === (step.phase === "done" ? 2 : step.phase === "exchange" || mode === "search" && step.phase === "compare" ? 1 : 0) ? "bg-selected font-bold" : "")}>{line}</code>)}
        </pre>
        <p className="algo-subtle"><code>{step.range ? `low=${step.range[0]} · high=${step.range[1]}` : ""} {step.active.length ? " · " + step.active.map((value, i) => `${i === 0 ? "i" : "j"}=${value}`).join(" · ") : ""}</code></p>
        <p>
          {t(L("Сравнения", "Comparisons", "Салыстырулар"))}{" "}
          <strong>{step.comparisons}</strong>
          {mode === "sort" && (
            <>
              {" "}
              · {t(L("Обмены", "Swaps", "Алмастырулар"))}{" "}
              <strong>{step.swaps}</strong>
            </>
          )}
        </p>
        <p className="algo-subtle">
          {done
            ? mode === "sort"
              ? t(L("Массив отсортирован", "Array sorted", "Массив сұрыпталды"))
              : step.found === -1
                ? t(L("Цели нет", "Target absent", "Мақсат жоқ"))
                : t(
                    L(
                      `Найдено: индекс ${step.found}`,
                      `Found at index ${step.found}`,
                      `Индексі: ${step.found}`,
                    ),
                  )
            : t(
                L(
                  `Шаг ${Math.min(index, total)} из ${total}`,
                  `Step ${Math.min(index, total)} of ${total}`,
                  `${Math.min(index, total)} / ${total} қадам`,
                ),
              )}
        </p>
      </article>
    );
  }

  return (
    <div className="algo-stack">
      <div className="algo-row">
        <button
          aria-pressed={mode === "search"}
          onClick={() => toggle("search")}
        >
          {t(L("Поиск", "Search", "Іздеу"))}
        </button>
        <button aria-pressed={mode === "sort"} onClick={() => toggle("sort")}>
          {t(L("Сортировка", "Sorting", "Сұрыптау"))}
        </button>
      </div>
      <p>
        {mode === "search"
          ? t(
              L(
                "Сравни, сколько проверок потребуется двум алгоритмам на одном отсортированном массиве. Попробуй сначала отсутствующее число.",
                "Compare how many checks both algorithms need on the same sorted array. Try a missing target first.",
                "Бір сұрыпталған массивте екі алгоритмнің салыстыру санын қара. Алдымен жоқ мәнді іздеп көр.",
              ),
            )
          : t(
              L(
                "Оба алгоритма используют соседние обмены. Попробуй уже отсортированный и обратный порядок, затем сравни число сравнений.",
                "Both algorithms use adjacent swaps. Try sorted and reverse inputs, then compare the number of comparisons.",
                "Екі алгоритм көршілерді алмастырады. Сұрыпталған және кері ретті тексеріп, салыстыру санын қара.",
              ),
            )}
      </p>
      {mode === "sort" && <div className="algo-row">
        <button aria-pressed={alternate} onClick={() => { setAlternate(!alternate); reset(); }}>{t(L("Выбором / быстрая", "Selection / quicksort", "Таңдау / жылдам сұрыптау"))}</button>
        <button disabled={!active || nextExchange < 0} onClick={() => {
          setPlaying(false); setGuess([]); setFeedback(t(L("Выбери два элемента в первом алгоритме.", "Select two elements in the first algorithm.", "Бірінші алгоритмнен екі элемент таңда.")));
        }}>{t(L("Угадай следующий обмен", "Predict the next swap", "Келесі алмасуды болжа"))}</button>
        {guess && <button onClick={() => setGuess(null)}>{t(L("Отмена", "Cancel", "Бас тарту"))}</button>}
        {feedback && <span role="status">{feedback}</span>}
      </div>}
      <div className="algo-row">
        <button onClick={() => {
          setInput(mode === "sort" ? "34 12 28 11 36 24 15" : searchExample);
          setTarget("23");
          reset();
        }}>{t(L("Обычный пример", "Standard example", "Қалыпты мысал"))}</button>
        <button onClick={() => {
          if (mode === "sort") setInput("48 42 36 30 24 18 12 6");
          else { setInput(searchExample); setTarget("24"); }
          reset();
        }}>{mode === "sort" ? t(L("Обратный порядок", "Reverse order", "Кері рет")) : t(L("Цели нет в массиве", "Missing target", "Мақсат массивте жоқ"))}</button>
        {mode === "sort" && <button onClick={() => { setInput("6 12 18 24 36 30 42 48"); reset(); }}>
          {t(L("Почти отсортирован", "Nearly sorted", "Дерлік сұрыпталған"))}
        </button>}
      </div>
      <div className="algo-inputs">
        <label>
          {t(
            L(
              "Массив · 2–12 целых чисел",
              "Array · 2–12 integers",
              "Массив · 2–12 бүтін сан",
            ),
          )}
          <input
            value={input}
            maxLength={80}
            onChange={(e) => {
              setInput(e.target.value);
              reset();
            }}
          />
        </label>
        {mode === "search" && (
          <label>
            {t(L("Цель", "Target", "Мақсат"))}
            <input
              type="number"
              value={target}
              onChange={(e) => {
                setTarget(e.target.value);
                reset();
              }}
            />
          </label>
        )}
      </div>
      {!active ? (
        <p role="status">
          {!valid
            ? t(
                L(
                  "Введите от 2 до 12 целых чисел от −999 до 999 и целую цель для поиска.",
                  "Enter 2–12 integers from −999 to 999 and an integer search target.",
                  "−999 бен 999 аралығындағы 2–12 бүтін сан мен мақсат енгіз.",
                ),
              )
            : t(
                L(
                  "Для двоичного поиска массив должен идти по возрастанию.",
                  "Binary search requires the array to be in ascending order.",
                  "Екілік іздеуге өсу ретімен сұрыпталған массив қажет.",
                ),
              )}
        </p>
      ) : (
        <>
          <dl className="enkodra-comparison" aria-label={t(L("Сравнения на текущем шаге", "Comparisons at this step", "Осы қадамдағы салыстырулар"))}>
            {lanes.map((steps, n) => <div key={algorithms[n]}>
              <dt>{t(names[algorithms[n]])}</dt>
              <dd>{steps[Math.min(index, steps.length - 1)].comparisons} <small className="text-xs font-normal text-muted-ink">{t(L("сравнений", "comparisons", "салыстыру"))}</small></dd>
            </div>)}
            <div>
              <dt>{t(L("Ход демонстрации", "Playback", "Көрсету барысы"))}</dt>
              <dd>{index} / {last}</dd>
            </div>
          </dl>
          <div className="algo-grid two">
            {lanes.map((steps, n) =>
              lane(
                algorithms[n],
                steps[Math.min(index, steps.length - 1)],
                steps.length - 1,
                index >= steps.length - 1,
              ),
            )}
          </div>
          <div className="algo-row">
            <label className="flex min-w-44 flex-1 items-center gap-3">
              {t(L("Шаг", "Step", "Қадам"))} {index}/{last}
              <input type="range" disabled={!!guess} min={0} max={last} value={index} className="w-full accent-accent"
                onChange={event => { setPlaying(false); setIndex(Number(event.target.value)); }}/>
            </label>
            <button
              disabled={!!guess || index === 0}
              onClick={() => {
                setPlaying(false);
                setIndex(index - 1);
              }}
            >
              <ChevronLeft size={17} />
              {t(L("Назад", "Back", "Артқа"))}
            </button>
            <button
              disabled={!!guess || index === last}
              onClick={() => {
                setPlaying(false);
                setIndex(index + 1);
              }}
            >
              {t(L("Шаг", "Step", "Қадам"))}
              <ChevronRight size={17} />
            </button>
            <button
              onClick={() => {
                if (index === last) setIndex(0);
                setPlaying(!playing);
              }}
            >
              {playing ? <Pause size={17} /> : <Play size={17} />}
              {playing
                ? t(L("Пауза", "Pause", "Кідірту"))
                : t(L("Запуск", "Play", "Іске қосу"))}
            </button>
            <button
              onClick={reset}
              aria-label={t(L("Сбросить", "Reset", "Қалпына келтіру"))}
            >
              <RotateCcw size={17} />
            </button>
            <label>
              {t(L("Скорость", "Speed", "Жылдамдық"))}{" "}
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
              >
                <option value={1100}>0.6×</option>
                <option value={650}>1×</option>
                <option value={280}>2.3×</option>
              </select>
            </label>
          </div>
        </>
      )}
    </div>
  );
}
