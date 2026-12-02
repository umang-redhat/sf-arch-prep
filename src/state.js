const KEY = "sf-arch-prep-v1";

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw);
    return {
      ...emptyState(),
      ...parsed,
      scenarios: parsed.scenarios || {},
      questions: parsed.questions || {},
    };
  } catch {
    return emptyState();
  }
}

function emptyState() {
  return { lastHash: "#/", scenarios: {}, questions: {} };
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function scenarioRecord(state, id) {
  if (!state.scenarios[id]) state.scenarios[id] = { bookmark: false, scores: {} };
  if (!state.scenarios[id].scores) state.scenarios[id].scores = {};
  return state.scenarios[id];
}

export function questionRecord(state, id) {
  if (!state.questions[id]) state.questions[id] = { bookmark: false, mark: null };
  return state.questions[id];
}
