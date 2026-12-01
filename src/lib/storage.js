const STORAGE_KEY = 'jsonstore.v1';

/** Carga el estado completo. Si no hay nada guardado o está corrupto, devuelve estado vacío. */
export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { groups: [] };
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.groups)) return { groups: [] };
    return parsed;
  } catch {
    return { groups: [] };
  }
}

/** Guarda el estado completo. Devuelve { ok: true } o { ok: false }. */
export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

/** ID único con fallback para navegadores viejos. */
export function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
}

/** Valida el texto como JSON. Si es válido, devuelve también el texto formateado. */
export function validateJson(text) {
  try {
    const parsed = JSON.parse(text);
    return { valid: true, formatted: JSON.stringify(parsed, null, 2) };
  } catch (e) {
    return { valid: false, error: e.message };
  }
}

/** Copia texto al portapapeles con fallback. Devuelve true/false. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

/** Fecha local legible, ej: "30/11/2026, 10:05:00" */
export function now() {
  return new Date().toLocaleString('es');
}
