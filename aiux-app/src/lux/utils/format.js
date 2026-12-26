import {isServer} from 'lit';

function locale() {
  if (isServer) return 'en-US';
  return document.documentElement.lang || navigator.language || 'en-US';
}

/** Whole-dollar currency, e.g. $310,000 */
export function money(v) {
  const n = Number(v) || 0;
  return new Intl.NumberFormat(locale(), {style: 'currency', currency: 'USD', maximumFractionDigits: 0}).format(n);
}

/** Compact currency, e.g. $435K */
export function moneyShort(v) {
  const n = Number(v) || 0;
  return new Intl.NumberFormat(locale(), {style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1}).format(n);
}

export function num(v) {
  return new Intl.NumberFormat(locale()).format(Number(v) || 0);
}

export function pct(v) {
  return new Intl.NumberFormat(locale(), {style: 'percent', maximumFractionDigits: 1}).format((Number(v) || 0) / 100);
}

/** Builds the data object <aiux-score> expects. */
export function scoreData(label, value, formattedValue, sentiment = 'neutral') {
  return {
    label, value: Number(value) || 0, formattedValue, format: 'plain',
    denominator: null, formattedDenominator: null, sentiment, color: null,
    change: null, target: null
  };
}

/** Badge class for a recovery stage. */
export function stageBadge(stage) {
  switch (stage) {
    case 'recovered': return 'aiux-badge-success';
    case 'approved': case 'submitted': return 'aiux-badge-info';
    case 'partial': case 'pending_approval': return 'aiux-badge-warning';
    case 'rejected': case 'disputed': return 'aiux-badge-error';
    default: return 'aiux-badge-ghost';
  }
}
