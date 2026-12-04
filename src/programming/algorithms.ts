export type Step = {
  values: number[];
  active: number[];
  comparisons: number;
  swaps: number;
  range?: [number, number];
  found?: number;
  exchange?: [number, number];
  phase?: "compare" | "exchange" | "done";
};
export type Algorithm = "linear" | "binary" | "bubble" | "insertion" | "selection" | "quick";

export function trace(
  algorithm: Algorithm,
  input: number[],
  target: number,
): Step[] {
  const values = [...input];
  const steps: Step[] = [];
  let comparisons = 0,
    swaps = 0;
  const push = (active: number[], extra: Partial<Step> = {}) =>
    steps.push({ values: [...values], active, comparisons, swaps, ...extra });
  push([]);
  if (algorithm === "linear" || algorithm === "binary") {
    let low = 0,
      high = values.length - 1;
    while (low <= high) {
      const index = algorithm === "binary" ? Math.floor((low + high) / 2) : low;
      comparisons++;
      const match = values[index] === target;
      push([index], { phase: "compare", range: [low, high], found: match ? index : undefined });
      if (match) return steps;
      if (algorithm === "binary" && values[index] > target) high = index - 1;
      else low = index + 1;
    }
    push([], { phase: "done", range: [low, high], found: -1 });
    return steps;
  }

  const exchange = (left: number, right: number) => {
    if (left === right) return;
    [values[left], values[right]] = [values[right], values[left]];
    swaps++;
    push([left, right], { phase: "exchange", exchange: [left, right] });
  };
  const less = (left: number, right: number) => {
    comparisons++;
    push([left, right], { phase: "compare" });
    return values[left] < values[right];
  };
  const compare = (left: number, right: number) => {
    if (!less(right, left)) return false;
    exchange(left, right);
    return true;
  };
  if (algorithm === "bubble") {
    for (let end = values.length - 1; end > 0; end--) {
      let changed = false;
      for (let i = 0; i < end; i++) changed = compare(i, i + 1) || changed;
      if (!changed) break;
    }
  } else if (algorithm === "selection") {
    for (let left = 0; left + 1 < values.length; left++) {
      let minimum = left;
      for (let i = left + 1; i < values.length; i++) if (less(i, minimum)) minimum = i;
      exchange(left, minimum);
    }
  } else if (algorithm === "quick") {
    function sort(left: number, right: number) {
      if (left >= right) return;
      let position = left;
      for (let i = left; i < right; i++) if (less(i, right)) exchange(position++, i);
      exchange(position, right);
      sort(left, position - 1);
      sort(position + 1, right);
    }
    sort(0, values.length - 1);
  } else {
    for (let i = 1; i < values.length; i++) {
      for (let j = i; j > 0 && compare(j - 1, j); j--) {
        /* move the item left */
      }
    }
  }
  push([], { phase: "done" });
  return steps;
}
