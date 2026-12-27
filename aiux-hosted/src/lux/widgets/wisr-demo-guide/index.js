import {html, css, nothing, isServer} from 'lit';
import {customElement} from 'lit/decorators.js';
import {AIUXWidgetElement, decorators} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';

const {name, description, bestFor, chatCompatible, category, server, discoverable, acl} = decorators;

// Each act: [key, title, agent, where (app path), what to do, what to say, done-check]
const ACTS = [
  ['problem', () => i18n.getMessage('The problem'), () => '', './claims', () => i18n.getMessage('Show the 1,250 claims. Filter on failure code CP-417.'),
    () => i18n.getMessage('Each dealer repairs the car, files the claim and gets paid. Nobody looks across claims. Hidden here are 87 failures of the same EV component: $435,000 nobody has linked to a supplier.'), () => true],
  ['submit', () => i18n.getMessage('A dealer submits a claim'), () => i18n.getMessage('Warranty Intake · Traceability'), './submit', () => i18n.getMessage('Submit the pre-filled claim and watch the agent steps complete.'),
    () => i18n.getMessage('The Intake Agent checks the claim is complete and costs it. The Traceability Agent resolves the serial to batch VB-2408-A, Northfield plant, Voltaris pump.'), s => !!s.live_claim],
  ['pattern', () => i18n.getMessage('AI identifies the pattern'), () => i18n.getMessage('Failure Pattern Agent'), './patterns', () => i18n.getMessage('Open the failure pattern.'),
    () => i18n.getMessage('88 claims for the same component and failure code, 12 dealers, 4 batches, 3 plants, 2 suppliers. That is no longer 88 repairs. It is one systemic supplier issue.'), s => s.patterns > 0],
  ['contract', () => i18n.getMessage('ERP trace and supplier contract'), () => i18n.getMessage('Contract Intelligence Agent'), './patterns', () => i18n.getMessage('Use the Contract Intelligence Agent in AI Agent Studio, or show the contract in the pattern summary.'),
    () => i18n.getMessage('Quality agreement VOL-SQA-2023-014: 80% of warranty cost, parts within 36 months of production, 90 days to notify, containment in 48 hours.'), s => s.patterns > 0],
  ['recovery', () => i18n.getMessage('Recovery calculated using business rules'), () => i18n.getMessage('Recovery Agent'), './recovery', () => i18n.getMessage('Open the Voltaris request and expand "Calculation basis".'),
    () => i18n.getMessage('Seven claims from batch VB-2303-C are excluded: built March 2023, outside the 36-month window. Every dollar has a basis the supplier can check.'), s => s.recovery_requests > 0],
  ['quality', () => i18n.getMessage('Quality investigation initiated'), () => i18n.getMessage('Quality Coordination Agent'), './quality', () => i18n.getMessage('Show the two 8D investigations and their containment.'),
    () => i18n.getMessage('One 8D per supplier, with suspect batches and containment: quarantine stock, a dealer bulletin, supplier sorting at their cost.'), s => s.investigations > 0],
  ['approve', () => i18n.getMessage('The warranty manager approves'), () => i18n.getMessage('Human in the loop'), './recovery', () => i18n.getMessage('Approve the Kestrel request, then record $30,000 recovered with credit memo CM-9100045512.'),
    () => i18n.getMessage('The Head of Warranty approves, and a supplier case opens automatically. When the supplier pays, the money is recorded and the request moves to Recovered.'), s => s.recovered > 0],
  ['exec', () => i18n.getMessage('Executive insights'), () => i18n.getMessage('Executive Insights Agent'), './home', () => i18n.getMessage('Return to the Command Center, or ask the Executive Insights Agent for a summary.'),
    () => i18n.getMessage('$314,000 of the $440,000 exposure is recoverable, $30,000 is already recovered, $284,000 is waiting on one approval.'), s => s.recovered > 0]
];

@customElement('x-jdemo-wisr-wisr-demo-demo-guide')
@name('WISR Demo Guide')
@description('Guided presenter runbook for the WISR end-to-end demo. Tracks which acts are complete from live instance data and links to the page for each act.')
@bestFor('Presenting the WISR demo step by step.')
@chatCompatible(false)
@category('custom')
@server('./server-script.js')
@discoverable(true)
@acl([{decision: 'allow_if', securityAttribute: 'user_is_authenticated', id: 'wisr-widget-auth'}])
export default class WisrDemoGuide extends AIUXWidgetElement {
  static properties = {
    _status: {state: true},
    _canReset: {state: true},
    _confirm: {state: true},
    _busy: {state: true},
    _notice: {state: true},
    _error: {state: true},
    _showSay: {state: true},
    _current: {state: true}
  };

  static styles = css`:host { display: block; }`;

  constructor() {
    super();
    this._status = null;
    this._error = '';
    this._showSay = true;
    this._current = 0;
  }

  connectedCallback() {
    super.connectedCallback();
    if (isServer) return;
    try { this._showSay = localStorage.getItem('wisr-demo-say') !== '0'; }
    catch { /* Retain the default when storage is disabled. */ }
    this._load();
  }

  async _load() {
    try {
      const res = await this.server.get({action: 'status'});
      if (res.isError) { this._error = res.errorMessage; return; }
      this._status = res.status;
      this._canReset = res.canReset;
      this._confirm = false;
      this._error = '';
      const firstOpen = ACTS.findIndex(a => !a[6](this._status));
      this._current = firstOpen === -1 ? ACTS.length - 1 : firstOpen;
    } catch (e) {
      this._error = i18n.getMessage('Could not read the demo status.');
    }
  }

  async _resetScenario(e) {
    e.preventDefault();
    if (this._busy || !this._confirm || !this._canReset) return;
    const confirmation = e.target.elements.confirmation.value;
    if (confirmation !== 'RESET') return;
    this._busy = true;
    this._notice = '';
    try {
      const result = await this.server.get({action: 'resetScenario', claimId: this._status.live_claim.sys_id, confirmation});
      if (result.isError) { this._error = result.errorMessage; return; }
      this._notice = Number(result.count) === 1250 && !result.status.live_claim
        ? i18n.getMessage('Scenario reset. The 1,250 historical claims are ready.')
        : i18n.getMessage('Review the claim count before restarting.');
      await this._load();
    } catch {
      this._error = i18n.getMessage('Reset could not be verified. Refresh before retrying.');
    } finally {
      this._busy = false;
      this._confirm = false;
    }
  }

  _toggleSay() {
    this._showSay = !this._showSay;
    if (!isServer) {
      try { localStorage.setItem('wisr-demo-say', this._showSay ? '1' : '0'); }
      catch { /* Keep the selection in memory. */ }
    }
  }

  _act(a, i) {
    const [key, title, agent, href, doIt, say, check] = a;
    const done = this._status ? check(this._status) : false;
    const open = i === this._current;
    return html`<li class="aiux-card border ${open ? 'border-primary' : 'border-base-300'} bg-base-100 shadow-sm">
      <div class="aiux-card-body gap-3 p-5">
        <div class="flex flex-wrap items-center gap-3">
          <span class="grid size-9 place-items-center rounded-lg ${done ? 'bg-success text-success-content' : 'bg-primary text-primary-content'} text-sm font-bold" aria-hidden="true">${done ? '✓' : i + 1}</span>
          <h3 class="min-w-0 flex-1 text-base font-semibold break-words">${title()}</h3>
          ${agent() ? html`<span class="aiux-badge aiux-badge-ghost aiux-badge-sm">${agent()}</span>` : nothing}
          <span class="aiux-badge aiux-badge-soft aiux-badge-sm ${done ? 'aiux-badge-success' : 'aiux-badge-neutral'}">${done ? i18n.getMessage('Done') : i18n.getMessage('To do')}</span>
        </div>
        <p class="text-sm"><span class="font-semibold">${i18n.getMessage('Do:')}</span> ${doIt()}</p>
        ${this._showSay ? html`<blockquote class="border-s-4 border-primary bg-base-200 p-3 text-sm italic">${say()}</blockquote>` : nothing}
        <div class="aiux-card-actions justify-end">
          <a class="aiux-btn ${open ? 'aiux-btn-primary' : 'aiux-btn-primary aiux-btn-outline'} aiux-btn-sm" href=${href} data-act=${key}>${i18n.getMessage('Go to this step')}</a>
        </div>
      </div>
    </li>`;
  }

  render() {
    const s = this._status;
    const doneCount = s ? ACTS.filter(a => a[6](s)).length : 0;
    return html`
      <div class="mb-4 flex flex-wrap items-center gap-3">
        <progress class="aiux-progress aiux-progress-primary w-56" value=${doneCount} max=${ACTS.length} aria-label=${i18n.getMessage('Demo progress')}></progress>
        <span class="text-sm" aria-live="polite">${i18n.getMessage('{0} of {1} acts done', [String(doneCount), String(ACTS.length)])}</span>
        <span class="flex-1"></span>
        <button class="aiux-btn aiux-btn-ghost aiux-btn-sm" @click=${this._toggleSay} aria-pressed=${this._showSay ? 'true' : 'false'}>${this._showSay ? i18n.getMessage('Hide talk track') : i18n.getMessage('Show talk track')}</button>
        <button class="aiux-btn aiux-btn-ghost aiux-btn-sm" @click=${this._load}>${i18n.getMessage('Refresh status')}</button>
      </div>
      ${this._error ? html`<div class="aiux-alert aiux-alert-warning aiux-alert-soft mb-4" role="alert">${this._error}</div>` : nothing}
      <div class="mb-4 flex flex-wrap items-center gap-3">
        <a class="aiux-btn aiux-btn-primary aiux-btn-sm" href="./home">${i18n.getMessage('Start with Otto')}</a>
        ${this._canReset && !this._confirm ? html`<button class="aiux-btn aiux-btn-outline aiux-btn-sm" @click=${() => { this._confirm = true; }}>${i18n.getMessage('Reset scenario')}</button>` : nothing}
        ${this._notice ? html`<span role="status">${this._notice}</span>` : nothing}
      </div>
      ${this._confirm ? html`<form aria-label=${i18n.getMessage('Reset scenario')} class="mb-4 rounded-lg border border-warning p-4" @submit=${this._resetScenario}>
        <p>${i18n.getMessage('Delete demo claim {0}, its pattern, investigations, approvals, supplier cases and recovery requests for all presenters. This clears analysis links and keeps the 1,250 historical claims. This cannot be undone.', [s.live_claim.number])}</p>
        <label class="my-3 block">${i18n.getMessage('Type RESET to confirm')} <input name="confirmation" pattern="RESET" required autocomplete="off" class="aiux-input aiux-input-sm" /></label>
        <button type="button" ?disabled=${this._busy} class="aiux-btn aiux-btn-sm" @click=${() => { this._confirm = false; }}>${i18n.getMessage('Cancel')}</button>
        <button type="submit" ?disabled=${this._busy} class="aiux-btn aiux-btn-error aiux-btn-sm">${this._busy ? i18n.getMessage('Resetting…') : i18n.getMessage('Confirm reset')}</button>
      </form>` : nothing}
      <ol class="flex flex-col gap-4">${ACTS.map((a, i) => this._act(a, i))}</ol>`;
  }
}
