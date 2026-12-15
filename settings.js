// Settings shared by both pages, remembered on this phone.

export const store = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage blocked: still works, just not remembered */ } },
};

export function applyFontStep(n) {
  const step = Math.min(3, Math.max(0, Number(n) || 0));
  store.set('whichone.fontStep', String(step));
  document.documentElement.dataset.fontStep = step;
  document.getElementById('font-down').disabled = step === 0;
  document.getElementById('font-up').disabled = step === 3;
  return step;
}
