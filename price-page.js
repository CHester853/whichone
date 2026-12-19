import { finalPrice } from './price.js';
import { formatMoney } from './format.js';
import { store, applyFontStep, applyTheme } from './settings.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const FIELDS = ['price', 'promo', 'extra', 'tax'];

// "20% + 10% off, 8% tax"; empty promotions are left out.
function summary(v) {
  const promos = [v.promo, v.extra].map(s => s.trim()).filter(Boolean);
  const off = promos.length ? promos.map(p => p + '%').join(' + ') + ' off, ' : '';
  return `${off}${v.tax.trim() || '0'}% tax`;
}

// Screen readers get the price after typing pauses, not on every keystroke.
let announceTimer;
function announce(text) {
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => {
    if ($('announce').textContent !== text) $('announce').textContent = text;
  }, 800);
}

function render() {
  const v = Object.fromEntries(FIELDS.map(f => [f, $(f).value]));
  const { value, error } = finalPrice(v);
  $('msg').textContent = error;
  if (value === null) {
    $('results').innerHTML = '<p class="hint">Enter a price</p>';
    announce(error || 'Enter a price');
    return;
  }
  $('results').innerHTML = `
    <div class="result"><div class="banner">
      <div class="kicker">YOU PAY</div>
      <div class="big">${formatMoney(value)}</div>
      <div>${esc(summary(v))}</div>
    </div></div>`;
  announce('You pay ' + formatMoney(value));
}

$('tax').value = store.get('whichone.taxRate') || '8'; // cleared or never set: back to the Ohio default
$('price-form').addEventListener('input', () => {
  store.set('whichone.taxRate', $('tax').value);
  render();
});
$('clear').addEventListener('click', () => {
  ['price', 'promo', 'extra'].forEach(f => { $(f).value = ''; });
  render();
  $('price').focus();
});

let fontStep = applyFontStep(store.get('whichone.fontStep'));
$('font-down').addEventListener('click', () => { fontStep = applyFontStep(fontStep - 1); });
$('font-up').addEventListener('click', () => { fontStep = applyFontStep(fontStep + 1); });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');

render();

let theme = applyTheme(store.get('whichone.theme'));
$('theme-pop').addEventListener('click', () => { theme = applyTheme(theme === 'pop' ? 'normal' : 'pop'); });
