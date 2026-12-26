import {html, css, nothing} from 'lit';
import {customElement} from 'lit/decorators.js';
import {repeat} from 'lit/directives/repeat.js';
import {styleMap} from 'lit/directives/style-map.js';
import {AIUXWidgetElement, decorators} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';
import '@servicenow/aiux/aiux-components-score';
import {money, num, pct, scoreData, stageBadge} from '../../utils/format.js';

const {name, description, bestFor, chatCompatible, category, server, discoverable, acl} = decorators;

@customElement('x-snc-wisr-wisr-aiux-command-center')
@name('WISR Command Center')
@description('Warranty exposure, supplier recovery KPIs, failures by production batch, recovery pipeline and open risks for the WISR demo.')
@bestFor('The landing page of the Warranty Intelligence app.')
@chatCompatible(false)
@category('custom')
@server('./server-script.js')
@discoverable(true)
@acl([{decision: 'allow_if', securityAttribute: 'user_is_authenticated', id: 'wisr-widget-auth'}])
export default class WisrCommandCenter extends AIUXWidgetElement {
  static properties = {
    _loading: {state: true},
    _error: {state: true},
    _d: {state: true}
  };

  static styles = css`
    :host { display: block; }
  `;

  constructor() {
    super();
    this._loading = true;
    this._error = '';
    this._d = null;
    this._fetching = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this._load();
  }

  async _load() {
    if (this._fetching) return;
    this._fetching = true;
    this._loading = true;
    try {
      const res = await this.server.get({action: 'summary'});
      if (res.isError) this._error = res.errorMessage;
      else { this._d = res; this._error = ''; }
    } catch (e) {
      this._error = i18n.getMessage('Failed to load warranty data');
    } finally {
      this._loading = false;
      this._fetching = false;
    }
  }

  _skeleton() {
    return html`
      <div role="status" class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true" aria-label=${i18n.getMessage('Loading warranty data')}>
        ${[1, 2, 3, 4].map(() => html`<div class="aiux-skeleton h-28 w-full rounded-xl"></div>`)}
      </div>
      <div class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div class="aiux-skeleton h-64 w-full rounded-xl"></div>
        <div class="aiux-skeleton h-64 w-full rounded-xl"></div>
      </div>`;
  }

  _kpis() {
    const s = this._d.summary || {};
    const r = s.recovery || {};
    const related = this._d.related || {claims: 0, exposure: 0};
    const inRecovery = (r.requests || []).length > 0;
    const exposure = inRecovery ? r.exposure_in_recovery : related.exposure;
    const potential = inRecovery ? r.proposed_recovery : (s.patterns?.[0]?.potential_recovery || 0);
    return html`
      <ul class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label=${i18n.getMessage('Key figures')}>
        <li><aiux-score .data=${scoreData(i18n.getMessage('Related component failures'), related.claims, num(related.claims), 'neutral')}></aiux-score></li>
        <li><aiux-score .data=${scoreData(i18n.getMessage('Warranty exposure'), exposure, money(exposure), 'negative')}></aiux-score></li>
        <li><aiux-score .data=${scoreData(i18n.getMessage('Proposed supplier recovery'), potential, money(potential), 'positive')}></aiux-score></li>
        <li><aiux-score .data=${scoreData(i18n.getMessage('Recovered to date'), r.recovered_to_date || 0, money(r.recovered_to_date || 0), 'positive')}></aiux-score></li>
      </ul>
      <dl class="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        ${this._stat(i18n.getMessage('Historical claims'), num(s.total_claims))}
        ${this._stat(i18n.getMessage('Cost per claim'), money(s.cost_per_claim))}
        ${this._stat(i18n.getMessage('Recovery rate'), inRecovery ? pct(r.recovery_rate_pct_of_exposure) : '—')}
        ${this._stat(i18n.getMessage('Unresolved recovery value'), inRecovery ? money(r.unresolved_recovery_value) : '—')}
      </dl>`;
  }

  _stat(label, value) {
    return html`<div class="rounded-lg border border-base-300 bg-base-100 p-3">
      <dt class="text-xs text-text-secondary break-words">${label}</dt>
      <dd class="text-lg font-semibold text-base-content">${value}</dd>
    </div>`;
  }

  _batches() {
    const rows = this._d.batches || [];
    const max = Math.max(1, ...rows.map(b => b.claims));
    return html`
      <section class="aiux-card border border-base-300 bg-base-100 shadow-sm" aria-labelledby="wisr-batches-h">
        <div class="aiux-card-body p-5">
          <h2 id="wisr-batches-h" class="aiux-card-title text-base">${i18n.getMessage('CP-417 failures by production batch')}</h2>
          ${rows.length === 0
            ? html`<p class="text-sm text-text-secondary">${i18n.getMessage('No related failures yet.')}</p>`
            : html`<ul class="flex flex-col gap-3">
                ${repeat(rows, b => b.batch, b => html`
                  <li class="grid grid-cols-[7rem_1fr_auto] items-center gap-3 text-sm">
                    <span class="font-medium break-words">${b.batch}</span>
                    <span class="h-3 overflow-hidden rounded-full bg-base-200" aria-hidden="true">
                      <span class="block h-full rounded-full bg-primary" style=${styleMap({width: `${Math.round((b.claims / max) * 100)}%`})}></span>
                    </span>
                    <span class="text-right tabular-nums">${i18n.getMessage('{0} claims · {1}', [num(b.claims), money(b.cost)])}</span>
                  </li>`)}
              </ul>`}
        </div>
      </section>`;
  }

  _pipeline() {
    const reqs = this._d.summary?.recovery?.requests || [];
    return html`
      <section class="aiux-card border border-base-300 bg-base-100 shadow-sm" aria-labelledby="wisr-pipe-h">
        <div class="aiux-card-body p-5">
          <h2 id="wisr-pipe-h" class="aiux-card-title text-base">${i18n.getMessage('Supplier recovery pipeline')}</h2>
          ${reqs.length === 0
            ? html`<div class="flex flex-col items-start gap-3">
                <p class="text-sm text-text-secondary">${i18n.getMessage('No recovery requests yet. Submit a dealer claim to start the flow.')}</p>
                <a class="aiux-btn aiux-btn-primary aiux-btn-sm" href="./submit">${i18n.getMessage('Submit a dealer claim')}</a>
              </div>`
            : html`<div class="overflow-x-auto"><table class="aiux-table aiux-table-sm">
                <thead><tr>
                  <th scope="col">${i18n.getMessage('Request')}</th>
                  <th scope="col">${i18n.getMessage('Supplier')}</th>
                  <th scope="col">${i18n.getMessage('Stage')}</th>
                  <th scope="col" class="text-right">${i18n.getMessage('Proposed')}</th>
                  <th scope="col" class="text-right">${i18n.getMessage('Recovered')}</th>
                </tr></thead>
                <tbody>${repeat(reqs, q => q.number, q => html`<tr>
                  <td><a class="aiux-link aiux-link-primary" href="./recovery?id=${q.number}">${q.number}</a></td>
                  <td class="break-words">${q.supplier}</td>
                  <td><span class="aiux-badge aiux-badge-soft aiux-badge-sm ${stageBadge(q.stage_value || '')}">${q.stage}</span></td>
                  <td class="text-right tabular-nums">${money(q.proposed)}</td>
                  <td class="text-right tabular-nums">${money(q.recovered)}</td>
                </tr>`)}</tbody>
              </table></div>`}
        </div>
      </section>`;
  }

  _risks() {
    const risks = this._d.summary?.unresolved_risks || [];
    if (!risks.length) return nothing;
    return html`
      <section class="aiux-alert aiux-alert-warning aiux-alert-soft mt-4 flex-col items-start" aria-labelledby="wisr-risk-h">
        <h2 id="wisr-risk-h" class="text-sm font-semibold">${i18n.getMessage('Unresolved risks')}</h2>
        <ul class="list-disc ps-5 text-sm">${risks.map(r => html`<li class="break-words">${r}</li>`)}</ul>
      </section>`;
  }

  render() {
    if (this._loading && !this._d) return this._skeleton();
    if (this._error) {
      return html`<div class="aiux-alert aiux-alert-error aiux-alert-soft" role="alert">
        <span>${this._error}</span>
        <button class="aiux-btn aiux-btn-sm aiux-btn-ghost" @click=${this._load}>${i18n.getMessage('Retry')}</button>
      </div>`;
    }
    return html`
      ${this._kpis()}
      <div class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        ${this._batches()}
        ${this._pipeline()}
      </div>
      ${this._risks()}
      <div class="mt-4 flex justify-end">
        <button class="aiux-btn aiux-btn-ghost aiux-btn-sm" @click=${this._load} ?disabled=${this._loading} aria-busy=${this._loading ? 'true' : 'false'}>
          ${i18n.getMessage('Refresh')}
        </button>
      </div>`;
  }
}
