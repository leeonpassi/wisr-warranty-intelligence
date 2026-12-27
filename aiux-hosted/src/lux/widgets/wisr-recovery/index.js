import '@servicenow/aiux-components-alert';
import {html, css, nothing, isServer} from 'lit';
import {customElement} from 'lit/decorators.js';
import {repeat} from 'lit/directives/repeat.js';
import {AIUXWidgetElement, decorators} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';
import {money, num, stageBadge} from '../../utils/format.js';

const {name, description, bestFor, chatCompatible, category, server, discoverable, acl} = decorators;

@customElement('x-jdemo-wisr-wisr-demo-recovery')
@name('WISR Supplier Recovery')
@description('Supplier recovery requests with the contract-based calculation, in-page warranty manager approval, and supplier case tracking with amount recovered and SAP credit memo.')
@bestFor('Acts 4 and 6 of the WISR demo: review, approve and track supplier recovery.')
@chatCompatible(false)
@category('custom')
@server('./server-script.js')
@discoverable(true)
@acl([{decision: 'allow_if', securityAttribute: 'user_is_authenticated', id: 'wisr-widget-auth'}])
export default class WisrRecovery extends AIUXWidgetElement {
  static properties = {
    _loading: {state: true},
    _error: {state: true},
    _items: {state: true},
    _preview: {state: true},
    _busy: {state: true},
    _notice: {state: true},
    _caseForm: {state: true}
  };

  static styles = css`:host { display: block; }`;

  constructor() {
    super();
    this._loading = true;
    this._error = '';
    this._items = [];
    this._busy = '';
    this._notice = '';
    this._caseForm = {};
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
      const res = await this.server.get({action: 'recoveryList'});
      if (res.isError) this._error = res.errorMessage;
      else { this._preview = res.preview; this._items = res.items || []; this._error = ''; }
    } catch (e) {
      this._error = i18n.getMessage('Failed to load recovery requests');
    } finally {
      this._loading = false;
      this._fetching = false;
    }
  }

  async _confirmProposal() {
    if (!this._preview || this._busy) return;
    this._busy = 'confirm';
    try {
      const {pattern, token} = this._preview;
      const res = await this.server.get({action: 'requestApproval', pattern, token});
      if (res.isError) this._error = res.errorMessage;
      else await this._load();
    } catch {
      this._error = i18n.getMessage('Check existing requests before trying again.');
    } finally {
      this._busy = '';
    }
  }

  _replace(updated) {
    this._items = this._items.map(i => (i.sys_id === updated.sys_id ? updated : i));
  }

  async _decide(item, decision) {
    if (this._busy) return;
    this._busy = item.sys_id;
    this._notice = '';
    try {
      const comment = decision === 'approved'
        ? i18n.getMessage('Approved in Warranty Intelligence - contract terms verified.')
        : i18n.getMessage('Rejected in Warranty Intelligence.');
      const res = await this.server.get({action: 'decide', recovery: item.sys_id, decision, comment});
      if (res.isError) { this._notice = res.errorMessage; return; }
      this._replace(res.result);
      this._notice = decision === 'approved'
        ? i18n.getMessage('{0} approved. Supplier case {1} created.', [item.number, res.result.supplier_case?.number || ''])
        : i18n.getMessage('{0} rejected.', [item.number]);
    } catch (e) {
      this._notice = i18n.getMessage('The decision could not be saved.');
    } finally {
      this._busy = '';
    }
  }

  _caseValue(id, key, fallback) {
    return this._caseForm[id]?.[key] ?? fallback;
  }

  _onCaseInput(id, key, value) {
    this._caseForm = {...this._caseForm, [id]: {...(this._caseForm[id] || {}), [key]: value}};
  }

  async _saveCase(item) {
    const sc = item.supplier_case;
    if (!sc || this._busy) return;
    this._busy = item.sys_id;
    this._notice = '';
    try {
      const res = await this.server.get({
        action: 'recordRecovery',
        supplierCase: sc.sys_id,
        amount: this._caseValue(sc.sys_id, 'amount', sc.claimed),
        response: this._caseValue(sc.sys_id, 'response', 'accepted'),
        creditMemo: this._caseValue(sc.sys_id, 'memo', sc.credit_memo || 'CM-9100045512')
      });
      if (res.isError) { this._notice = res.errorMessage; return; }
      this._replace(res.result);
      this._notice = i18n.getMessage('{0}: {1} recovered. Stage is now {2}.', [sc.number, money(res.result.recovered), res.result.stage_label]);
    } catch (e) {
      this._notice = i18n.getMessage('The supplier response could not be saved.');
    } finally {
      this._busy = '';
    }
  }

  _caseBlock(item) {
    const sc = item.supplier_case;
    if (!sc) return nothing;
    const id = sc.sys_id;
    const closed = item.stage === 'recovered';
    return html`<div class="rounded-lg border border-base-300 bg-base-200 p-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h4 class="text-sm font-semibold">${i18n.getMessage('Supplier case {0}', [sc.number])}</h4>
        <span class="text-sm tabular-nums">${i18n.getMessage('{0} recovered of {1}', [money(sc.recovered), money(sc.claimed)])}</span>
      </div>
      ${closed ? nothing : html`<div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div class="flex flex-col gap-1">
          <label class="aiux-label text-xs" for="resp-${id}">${i18n.getMessage('Supplier response')}</label>
          <select id="resp-${id}" class="aiux-select aiux-select-sm" .value=${this._caseValue(id, 'response', 'accepted')} @change=${e => this._onCaseInput(id, 'response', e.target.value)}>
            <option value="awaiting">${i18n.getMessage('Awaiting response')}</option>
            <option value="accepted">${i18n.getMessage('Accepted')}</option>
            <option value="partial">${i18n.getMessage('Partially accepted')}</option>
            <option value="disputed">${i18n.getMessage('Disputed')}</option>
          </select>
        </div>
        <div class="flex flex-col gap-1">
          <label class="aiux-label text-xs" for="amt-${id}">${i18n.getMessage('Amount recovered (USD)')}</label>
          <input id="amt-${id}" type="number" min="0" max=${sc.claimed} class="aiux-input aiux-input-sm" .value=${String(this._caseValue(id, 'amount', sc.claimed))} @input=${e => this._onCaseInput(id, 'amount', e.target.value)} />
        </div>
        <div class="flex flex-col gap-1">
          <label class="aiux-label text-xs" for="memo-${id}">${i18n.getMessage('SAP credit memo')}</label>
          <input id="memo-${id}" class="aiux-input aiux-input-sm" .value=${this._caseValue(id, 'memo', sc.credit_memo || 'CM-9100045512')} @input=${e => this._onCaseInput(id, 'memo', e.target.value)} />
        </div>
      </div>
      <div class="mt-3 flex justify-end">
        <button class="aiux-btn aiux-btn-primary aiux-btn-sm" @click=${() => this._saveCase(item)} ?disabled=${!!this._busy}>${i18n.getMessage('Record supplier response')}</button>
      </div>`}
    </div>`;
  }

  _card(item) {
    const pending = item.stage === 'pending_approval';
    const busy = this._busy === item.sys_id;
    return html`<article class="aiux-card border border-base-300 bg-base-100 shadow-sm" aria-labelledby="rec-${item.sys_id}">
      <div class="aiux-card-body gap-4 p-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <h3 id="rec-${item.sys_id}" class="text-base font-semibold break-words">${item.number} · ${item.supplier}</h3>
            <p class="text-sm text-text-secondary break-words">${i18n.getMessage('Contract {0} · Pattern {1}', [item.contract || '—', item.pattern || '—'])}</p>
          </div>
          <span class="aiux-badge aiux-badge-soft ${stageBadge(item.stage)}">${item.stage_label}</span>
        </div>
        <dl class="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div><dt class="text-text-secondary">${i18n.getMessage('Claims')}</dt><dd class="font-semibold">${i18n.getMessage('{0} of {1} eligible', [num(item.eligible), num(item.claims)])}</dd></div>
          <div><dt class="text-text-secondary">${i18n.getMessage('Exposure')}</dt><dd class="font-semibold">${money(item.exposure)}</dd></div>
          <div><dt class="text-text-secondary">${i18n.getMessage('Proposed recovery')}</dt><dd class="font-semibold text-success">${money(item.proposed)}</dd></div>
          <div><dt class="text-text-secondary">${i18n.getMessage('Recovered')}</dt><dd class="font-semibold">${money(item.recovered)}</dd></div>
        </dl>
        <details class="aiux-collapse aiux-collapse-arrow border border-base-300 bg-base-100">
          <summary class="aiux-collapse-title text-sm font-medium">${i18n.getMessage('Calculation basis')}</summary>
          <div class="aiux-collapse-content text-sm break-words"><p>${item.calculation}</p></div>
        </details>
        ${pending ? html`<div class="flex flex-wrap items-center justify-end gap-2">
          ${item.can_approve ? nothing : html`<span class="text-xs text-text-secondary">${i18n.getMessage('Only WISR Warranty Managers can approve.')}</span>`}
          <button class="aiux-btn aiux-btn-error aiux-btn-outline aiux-btn-sm" @click=${() => this._decide(item, 'rejected')} ?disabled=${busy || !item.can_approve}>${i18n.getMessage('Reject')}</button>
          <button class="aiux-btn aiux-btn-primary aiux-btn-sm" @click=${() => this._decide(item, 'approved')} ?disabled=${busy || !item.can_approve}>
            ${busy ? html`<span class="aiux-loading aiux-loading-spinner aiux-loading-xs" aria-hidden="true"></span>` : nothing}
            ${i18n.getMessage('Approve recovery')}
          </button>
        </div>` : nothing}
        ${this._caseBlock(item)}
      </div>
    </article>`;
  }

  render() {
    if (this._loading && !this._items.length) {
      return html`<div role="status" class="flex flex-col gap-4" aria-busy="true" aria-label=${i18n.getMessage('Loading recovery requests')}>
        <div class="aiux-skeleton h-48 w-full rounded-xl"></div><div class="aiux-skeleton h-48 w-full rounded-xl"></div></div>`;
    }
    if (this._error) {
      return html`<div class="aiux-alert aiux-alert-error aiux-alert-soft" role="alert"><aiux-alert-message type="warning" .message=${this._error}></aiux-alert-message>
        <button class="aiux-btn aiux-btn-sm aiux-btn-ghost" @click=${this._load}>${i18n.getMessage('Retry')}</button></div>`;
    }
    if (this._preview) {
      return html`<section class="space-y-4">
        <h2 class="text-lg font-semibold">${i18n.getMessage('Review before requesting approval')}</h2>
        ${this._preview.suppliers.map(s => html`<div class="rounded-lg border border-base-300 p-4">
          <strong>${s.supplier} · ${money(s.proposed_recovery)}</strong>
          <p>${s.contract} · ${s.basis}</p>
        </div>`)}
        <button class="aiux-btn aiux-btn-primary" ?disabled=${!!this._busy}
          @click=${this._confirmProposal}>${i18n.getMessage('Confirm and request manager approval')}</button>
      </section>`;
    }
    if (!this._items.length) {
      return html`<div class="flex flex-col items-center justify-center gap-3 rounded-xl border border-base-300 bg-base-100 p-10 text-center">
        <h2 class="text-base font-semibold">${i18n.getMessage('No recovery requests yet')}</h2>
        <p class="text-sm text-text-secondary">${i18n.getMessage('Submit a dealer claim. Once the pattern is systemic, the Recovery Agent proposes one request per supplier.')}</p>
        <a class="aiux-btn aiux-btn-primary aiux-btn-sm" href="./submit">${i18n.getMessage('Submit a dealer claim')}</a>
      </div>`;
    }
    const total = this._items.reduce((s, i) => s + (i.proposed || 0), 0);
    const recovered = this._items.reduce((s, i) => s + (i.recovered || 0), 0);
    return html`
      <div class="aiux-alert aiux-alert-info aiux-alert-soft mb-4" role="status" aria-live="polite" ?hidden=${!this._notice}>${this._notice}</div>
      <p class="mb-4 text-sm text-text-secondary">${i18n.getMessage('{0} proposed across {1} suppliers · {2} recovered so far', [money(total), String(this._items.length), money(recovered)])}</p>
      <div class="flex flex-col gap-4">${repeat(this._items, i => i.sys_id, i => this._card(i))}</div>
      <div class="mt-4 flex justify-end"><button class="aiux-btn aiux-btn-ghost aiux-btn-sm" @click=${this._load}>${i18n.getMessage('Refresh')}</button></div>`;
  }
}
