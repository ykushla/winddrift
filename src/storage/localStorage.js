export const APP_STATE_STORAGE_KEY = 'wind-drift-working-state-v1';
export const APP_STATE_SCHEMA_VERSION = 1;

export function buildPersistedState(state) {
  return {
    schemaVersion: APP_STATE_SCHEMA_VERSION,
    profile: state?.profile ?? null,
    targetDistance: Number(state?.targetDistance) || 100,
    interpolation: state?.interpolation || 'linear',
    windPoints: Array.isArray(state?.windPoints)
      ? state.windPoints.map(point => ({ ...point }))
      : [],
    importWarnings: Array.isArray(state?.importWarnings)
      ? [...state.importWarnings]
      : []
  };
}

export function saveWorkingState(state, storage = globalThis.localStorage) {
  if (!storage) return { ok: false, error: new Error('localStorage недоступний.') };

  try {
    const payload = buildPersistedState(state);
    storage.setItem(APP_STATE_STORAGE_KEY, JSON.stringify(payload));
    return { ok: true };
  } catch (error) {
    return { ok: false, error };
  }
}

export function loadWorkingState(storage = globalThis.localStorage) {
  if (!storage) return null;

  try {
    const raw = storage.getItem(APP_STATE_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (parsed?.schemaVersion !== APP_STATE_SCHEMA_VERSION) return null;
    if (!Array.isArray(parsed.windPoints)) return null;

    return parsed;
  } catch {
    return null;
  }
}

export function clearWorkingState(storage = globalThis.localStorage) {
  try {
    storage?.removeItem(APP_STATE_STORAGE_KEY);
  } catch {
    // Storage cleanup is best-effort only.
  }
}
