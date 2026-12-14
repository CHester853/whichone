import { compare } from './compare.js';
import { formatPercent, unitPriceDisplay, formatMoney, itemLabel, incompatibleMessage } from './format.js';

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
      <p class="msg" role="status"></p>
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
    return `<p class="hint">Enter at least 2 items to compare</p>${odd ? `<ul class="rows">${odd}</ul>` : ''}`;
  }
  const disp = unitPriceDisplay(result.family, result.ranked[0].unitPrice);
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

const VIEWS = { banner: renderBanner };

function renderResults(result, items) {
  $('results').innerHTML = (VIEWS[state.view] ?? renderBanner)(result, items);
}

function render() {
  const result = compare(state.items);
  renderResults(result, state.items);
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
  state.items.splice(Number(btn.dataset.remove), 1);
  renderItems();
  render();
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

renderItems();
render();

export { state, render, renderResults, VIEWS };
