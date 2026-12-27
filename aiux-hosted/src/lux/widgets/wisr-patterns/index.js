import {html, css, nothing, isServer} from 'lit';
import {customElement} from 'lit/decorators.js';
import {repeat} from 'lit/directives/repeat.js';
import {AIUXWidgetElement, decorators} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';
import {money, num} from '../../utils/format.js';

const {name, description, bestFor, chatCompatible, category, server, discoverable, acl} = decorators;

@customElement('x-jdemo-wisr-wisr-demo-patterns')
@name('WISR Failure Patterns')
@description('Systemic failure patterns found by the Failure Pattern Agent, with claim count, exposure, potential recovery and the batch / plant / supplier summary.')
@bestFor('Act 2 of the WISR demo: AI identifies the pattern.')
@chatCompatible(false)
@category('custom')
@server('./server-script.js')
@discoverable(true)
@acl([{decision: 'allow_if', securityAttribute: 'user_is_authenticated', id: 'wisr-widget-auth'}])
export default class WisrPatterns extends AIUXWidgetElement {
  static properties = {
    _loading: {state: true},
    _error: {state: true},
    _items: {state: true}
  };

  static styles = css`:host { display: block; }`;

  constructor() {
    super();
    this._loading = true;
    this._error = '';
    this._items = [];
    this._fetching = false;
  }

  connectedCallback() {
    super.connectedCallback();
    if (isServer) return;
    this._load();
  }

  async _load() {
    if (this._fetching) return;
    this._fetching = true;
    this._loading = true;
    try {
      const res = await this.server.get({action: 'patterns'});
      if (res.isError) this._error = res.errorMessage;
      else { this._items = res.items || []; this._error = ''; }
    } catch (e) {
      this._error = i18n.getMessage('Failed to load failure patterns');
    } finally {
      this._loading = false;
      this._fetching = false;
    }
  }

  _card(p) {
    const systemic = /systemic|recovery/i.test(p.status || '');
    return html`<article class="aiux-card border border-base-300 bg-base-100 shadow-sm" aria-labelledby="pat-${p.sys_id}">
      <div class="aiux-card-body gap-3 p-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <h3 id="pat-${p.sys_id}" class="text-base font-semibold break-words">${p.component} · ${p.code}</h3>
            <p class="text-sm text-text-secondary">${p.number}</p>
          </div>
          <span class="aiux-badge aiux-badge-soft ${systemic ? 'aiux-badge-error' : 'aiux-badge-warning'}">${p.status}</span>
        </div>
        <dl class="grid grid-cols-3 gap-3 text-sm">
          <div><dt class="text-text-secondary">${i18n.getMessage('Related claims')}</dt><dd class="text-lg font-semibold">${num(p.claims)}</dd></div>
          <div><dt class="text-text-secondary">${i18n.getMessage('Exposure')}</dt><dd class="text-lg font-semibold">${money(p.exposure)}</dd></div>
          <div><dt class="text-text-secondary">${i18n.getMessage('Potential recovery')}</dt><dd class="text-lg font-semibold text-success">${money(p.recovery)}</dd></div>
        </dl>
        ${p.summary ? html`<p class="text-sm leading-relaxed break-words">${p.summary}</p>` : nothing}
        <div class="aiux-card-actions justify-end">
          <a class="aiux-btn aiux-btn-primary aiux-btn-outline aiux-btn-sm" href="./claims?pattern=${p.sys_id}">${i18n.getMessage('View linked claims')}</a>
          <a class="aiux-btn aiux-btn-primary aiux-btn-sm" href="./recovery">${i18n.getMessage('Supplier recovery')}</a>
        </div>
      </div>
    </article>`;
  }

  render() {
    if (this._loading && !this._items.length) {
      return html`<div role="status" class="aiux-skeleton h-48 w-full rounded-xl" aria-busy="true" aria-label=${i18n.getMessage('Loading failure patterns')}></div>`;
    }
    if (this._error) {
      return html`<div class="aiux-alert aiux-alert-error aiux-alert-soft" role="alert"><span>${this._error}</span>
        <button class="aiux-btn aiux-btn-sm aiux-btn-ghost" @click=${this._load}>${i18n.getMessage('Retry')}</button></div>`;
    }
    if (!this._items.length) {
      return html`<div class="flex flex-col items-center justify-center gap-3 rounded-xl border border-base-300 bg-base-100 p-10 text-center">
        <h2 class="text-base font-semibold">${i18n.getMessage('No failure patterns yet')}</h2>
        <p class="text-sm text-text-secondary">${i18n.getMessage('Patterns appear when a submitted claim matches enough historical claims for the same component and failure code.')}</p>
        <a class="aiux-btn aiux-btn-primary aiux-btn-sm" href="./submit">${i18n.getMessage('Submit a dealer claim')}</a>
      </div>`;
    }
    return html`<div class="flex flex-col gap-4">${repeat(this._items, p => p.sys_id, p => this._card(p))}</div>`;
  }
}
