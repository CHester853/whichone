import { compare } from './compare.js';
import { formatPercent, formatMoney, itemLabel, incompatibleMessage, hintMessage, displayFor } from './format.js';

const UNIT_OPTIONS = ['', 'g', 'kg', 'ml', 'L', 'pcs'];
const X_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';

const emptyItem = () => ({ name: '', quantity: '', unit: '', price: '' });
const state = { items: [emptyItem(), emptyItem()], view: 'banner', fontStep: 0 };

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// --- Input list: rebuilt only on add/remove/clear so typing never loses focus ---

function renderItems() {
  const canRemove = state.items.length > 2;
  $('item-list').innerHTML = state.items.map((item, i) => `
    <fieldset class="item" data-i="${i}">
      <legend>Item ${i + 1}
        <button type="button" class="remove" data-remove="${i}" aria-label="Remove item ${i + 1}" ${canRemove ? '' : 'disabled'}>${X_ICON}</button>
      </legend>
      <div class="fields">
        <label class="name">Name (optional)<input data-field="name" value="${esc(item.name)}" autocomplete="off"></label>
        <label>Size<input data-field="quantity" type="text" inputmode="decimal" value="${esc(item.quantity)}" autocomplete="off"></label>
        <label>Unit<select data-field="unit">${UNIT_OPTIONS.map(u =>
          `<option value="${u}" ${u === item.unit ? 'selected' : ''}>${u || '—'}</option>`).join('')}</select></label>
        <label>Price<input data-field="price" type="text" inputmode="decimal" value="${esc(item.price)}" autocomplete="off"></label>
      </div>
      <p class="msg"></p>
    </fieldset>`).join('');
}

// --- Results ---

function oddRows(result, items) {
  return result.excluded
    .filter(x => x.reason === 'incompatible')
    .map(x => `<li class="odd"><span class="label">${esc(itemLabel(items[x.index]))}</span><span>${esc(incompatibleMessage(items[x.index].unit, result.family))}</span></li>`)
    .join('');
}

function renderBanner(result, items) {
  if (!result.enough) {
    const odd = oddRows(result, items);
    return `<p class="hint">${hintMessage(result)}</p>${odd ? `<ul class="rows">${odd}</ul>` : ''}`;
  }
  const disp = displayFor(result);
  const best = result.ranked.filter(r => r.isCheapest);
  const others = result.ranked.filter(r => !r.isCheapest);
  const perUnit = r => `${formatMoney(r.unitPrice * disp.multiplier)} ${disp.label}`;
  return `
    <div class="result">
      <div class="banner">
        <div class="kicker">BEST BUY</div>
        <div class="big">${best.map(r => esc(itemLabel(items[r.index]))).join(' or ')}</div>
        <div>${perUnit(best[0])}</div>
      </div>
      <ul class="rows">
        ${others.map(r => `<li><span class="label">${esc(itemLabel(items[r.index]))}</span>
          <span><span class="muted">${perUnit(r)}</span> <span class="more">${r.percentMore === null ? 'more expensive' : formatPercent(r.percentMore)}</span></span></li>`).join('')}
        ${oddRows(result, items)}
      </ul>
    </div>`;
}

const CHECK_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function renderCards(result, items) {
  if (!result.enough) return renderBanner(result, items); // same hint + odd marks
  const disp = displayFor(result);
  const cards = result.ranked.map(r => `
    <li class="card${r.isCheapest ? ' win' : ''}">
      <div class="card-top"><span class="label">${esc(itemLabel(items[r.index]))}</span>
        ${r.isCheapest ? `<span class="tag">${CHECK_ICON} Cheapest</span>`
          : `<span class="more">${r.percentMore === null ? 'more expensive' : formatPercent(r.percentMore)}</span>`}</div>
      <div class="muted">${formatMoney(r.unitPrice * disp.multiplier)} ${disp.label}</div>
    </li>`).join('');
  const odd = result.excluded.filter(x => x.reason === 'incompatible').map(x => `
    <li class="card odd"><div class="label">${esc(itemLabel(items[x.index]))}</div>
      <div>${esc(incompatibleMessage(items[x.index].unit, result.family))}</div></li>`).join('');
  return `<ul class="cards">${cards}${odd}</ul>`;
}

const VIEWS = { banner: renderBanner, cards: renderCards };

function renderResults(result, items) {
  $('results').innerHTML = (VIEWS[state.view] ?? renderBanner)(result, items);
}

// Screen readers get one short summary after typing pauses, not the whole result per keystroke.
let announceTimer;
function announce(result, items) {
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => {
    $('announce').textContent = result.enough
      ? 'Best buy: ' + result.ranked.filter(r => r.isCheapest).map(r => itemLabel(items[r.index])).join(' or ')
      : hintMessage(result);
  }, 800);
}

function render() {
  const result = compare(state.items);
  renderResults(result, state.items);
  announce(result, state.items);
  document.querySelectorAll('#item-list .item').forEach((row, i) => {
    const odd = result.excluded.find(x => x.index === i && x.reason === 'incompatible');
    row.querySelector('.msg').textContent = odd ? incompatibleMessage(state.items[i].unit, result.family) : '';
  });
}

// --- Events ---

const onField = e => {
  const field = e.target.dataset.field;
  if (!field) return;
  state.items[e.target.closest('.item').dataset.i][field] = e.target.value;
  render();
};
// Some browsers fire only `change` for <select>, so listen to both.
$('item-list').addEventListener('input', onField);
$('item-list').addEventListener('change', onField);

$('item-list').addEventListener('click', e => {
  const btn = e.target.closest('[data-remove]');
  if (!btn || state.items.length <= 2) return;
  const i = Number(btn.dataset.remove);
  state.items.splice(i, 1);
  renderItems();
  render();
  // Keep keyboard/VoiceOver users in place: next item's ✕, or Add item once ✕ is disabled.
  const next = document.querySelectorAll('#item-list .remove')[Math.min(i, state.items.length - 1)];
  (next && !next.disabled ? next : $('add-item')).focus();
});

$('add-item').addEventListener('click', () => {
  state.items.push(emptyItem());
  renderItems();
  render();
  $('item-list').lastElementChild.querySelector('[data-field="quantity"]').focus();
});

$('clear-all').addEventListener('click', () => {
  state.items = [emptyItem(), emptyItem()];
  renderItems();
  render();
});

// --- View and font size, remembered on this phone ---

const store = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage blocked: still works, just not remembered */ } },
};

function setView(view) {
  state.view = VIEWS[view] ? view : 'banner';
  store.set('whichone.view', state.view);
  document.querySelectorAll('#view-toggle [data-view]').forEach(b =>
    b.setAttribute('aria-pressed', String(b.dataset.view === state.view)));
  render();
}

function setFontStep(n) {
  state.fontStep = Math.min(3, Math.max(0, Number(n) || 0));
  store.set('whichone.fontStep', String(state.fontStep));
  document.documentElement.dataset.fontStep = state.fontStep;
  $('font-down').disabled = state.fontStep === 0;
  $('font-up').disabled = state.fontStep === 3;
  render();
}

$('view-toggle').addEventListener('click', e => {
  const b = e.target.closest('[data-view]');
  if (b) setView(b.dataset.view);
});
$('font-down').addEventListener('click', () => setFontStep(state.fontStep - 1));
$('font-up').addEventListener('click', () => setFontStep(state.fontStep + 1));

// --- Install hint (iPhone/iPad Safari only, until installed or dismissed) ---

const SHARE_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" aria-label="Share" role="img"><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5M5 11v9h14v-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

if (isIOS && navigator.standalone !== true && !store.get('whichone.hintDismissed')) {
  const hint = $('install-hint');
  hint.innerHTML = `<p>Install WhichOne: tap Share ${SHARE_ICON}, then <b>Add to Home Screen</b>.</p>
    <button type="button" class="remove" aria-label="Dismiss install tip">${X_ICON}</button>`;
  hint.hidden = false;
  hint.querySelector('button').addEventListener('click', () => {
    store.set('whichone.hintDismissed', '1');
    hint.hidden = true;
  });
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');

renderItems();
setFontStep(store.get('whichone.fontStep'));
setView(store.get('whichone.view') ?? 'banner');

export { state, render, renderResults, VIEWS, setView, setFontStep };
