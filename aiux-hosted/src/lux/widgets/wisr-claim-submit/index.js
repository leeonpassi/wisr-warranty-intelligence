import {html, css, nothing, isServer} from 'lit';
import {customElement} from 'lit/decorators.js';
import {AIUXWidgetElement, decorators} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';
import {money} from '../../utils/format.js';

const {name, description, bestFor, chatCompatible, category, server, discoverable, acl} = decorators;

import {DEFAULTS} from '../../utils/claim.js';

const FIELDS = [
  ['u_dealer', () => i18n.getMessage('Dealer'), 'text'],
  ['u_vin', () => i18n.getMessage('VIN'), 'text'],
  ['u_component', () => i18n.getMessage('Component'), 'text'],
  ['u_part_number', () => i18n.getMessage('Part number'), 'text'],
  ['u_serial_number', () => i18n.getMessage('Component serial number'), 'text'],
  ['u_failure_code', () => i18n.getMessage('Failure code'), 'text'],
  ['u_mileage', () => i18n.getMessage('Mileage (km)'), 'number'],
  ['u_parts_cost', () => i18n.getMessage('Parts cost (USD)'), 'number'],
  ['u_labor_cost', () => i18n.getMessage('Labor cost (USD)'), 'number'],
  ['u_failure_description', () => i18n.getMessage('Failure description'), 'textarea'],
  ['u_repair_description', () => i18n.getMessage('Repair performed'), 'textarea']
];

const STEPS = [
  ['submitted', () => i18n.getMessage('Dealer submits warranty claim'), () => i18n.getMessage('Warranty Intake Agent')],
  ['validated', () => i18n.getMessage('Claim validated and costed'), () => i18n.getMessage('Warranty Intake Agent')],
  ['traced', () => i18n.getMessage('Component batch traced through ERP'), () => i18n.getMessage('Component Traceability Agent')],
  ['pattern', () => i18n.getMessage('Similar historical claims found, pattern confirmed'), () => i18n.getMessage('Failure Pattern Agent')],
  ['recovery', () => i18n.getMessage('Supplier recovery calculated from the contract'), () => i18n.getMessage('Recovery Agent')],
  ['quality', () => i18n.getMessage('Quality investigation initiated'), () => i18n.getMessage('Quality Coordination Agent')]
];

@customElement('x-jdemo-wisr-wisr-demo-claim-submit')
@name('WISR Submit Dealer Claim')
@description('Pre-filled dealer warranty claim form. On submit it shows the AI agent chain completing live: validation, ERP trace, pattern, recovery and quality investigation.')
@bestFor('Act 1 of the WISR demo: a dealer submits a claim.')
@chatCompatible(false)
@category('custom')
@server('./server-script.js')
@discoverable(true)
@acl([{decision: 'allow_if', securityAttribute: 'user_is_authenticated', id: 'wisr-widget-auth'}])
export default class WisrClaimSubmit extends AIUXWidgetElement {
  static properties = {
    _evidence: {state: true},
    _checking: {state: true},
    _form: {state: true},
    _submitting: {state: true},
    _error: {state: true},
    _claim: {state: true},
    _progress: {state: true},
    _announce: {state: true}
  };

  static styles = css`:host { display: block; }`;

  constructor() {
    super();
    this._evidence = null;
    this._form = {...DEFAULTS};
    this._submitting = false;
    this._error = '';
    this._claim = null;
    this._progress = null;
    this._announce = '';
    this._timer = null;
    this._polls = 0;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._stopPolling();
  }

  _stopPolling() {
    if (this._timer) { clearTimeout(this._timer); this._timer = null; }
  }

  _onInput(e) {
    const {name: field, value} = e.target;
    if (field === 'u_failure_description') this._evidence = null;
    this._form = {...this._form, [field]: value};
  }

  async _checkEvidence() {
    const note = this._form.u_failure_description;
    this._checking = true;
    this._evidence = null;
    try {
      const res = await this.server.get({action: 'inspectNote', note});
      if (note === this._form.u_failure_description) this._evidence = res.result || {status: 'manual'};
    } catch {
      this._evidence = {status: 'manual'};
    } finally {
      this._checking = false;
    }
  }

  async _onSubmit(e) {
    e.preventDefault();
    if (this._submitting) return;
    this._submitting = true;
    this._error = '';
    this._progress = null;
    try {
      const res = await this.server.get({action: 'submitClaim', fields: this._form});
      if (res.isError) { this._error = res.errorMessage; return; }
      this._claim = res.result;
      this._announce = i18n.getMessage('Claim {0} submitted. Analysis is running.', [res.result.number]);
      this._polls = 0;
      this._poll();
    } catch (err) {
      this._error = i18n.getMessage('The claim could not be submitted.');
    } finally {
      this._submitting = false;
    }
  }

  async _poll() {
    if (isServer || !this._claim) return;
    this._polls += 1;
    try {
      const res = await this.server.get({action: 'claimProgress', claim: this._claim.sys_id});
      if (!res.isError) this._progress = res.result;
    } catch (err) { /* keep polling */ }
    const done = this._progress?.done;
    if (done) {
      this._announce = i18n.getMessage('Analysis complete. Review the proposal on the recovery page.');
      return;
    }
    if (this._polls < 20) this._timer = setTimeout(() => this._poll(), 2000);
    else this._announce = i18n.getMessage('Analysis is taking longer than expected. Open the claim to check its status.');
  }

  _reset() {
    this._stopPolling();
    this._evidence = null;
    this._form = {...DEFAULTS};
    this._claim = null;
    this._progress = null;
    this._error = '';
  }

  _field([key, label, type]) {
    const id = `wisr-f-${key}`;
    const wide = type === 'textarea';
    return html`<div class="flex flex-col gap-1.5 ${wide ? 'sm:col-span-2 lg:col-span-3' : ''}">
      <label class="aiux-label text-sm font-medium text-base-content" for=${id}>${label()}</label>
      ${wide
        ? html`<textarea id=${id} name=${key} class="aiux-textarea aiux-textarea-sm w-full" rows="2" .value=${this._form[key] || ''} @input=${this._onInput} ?disabled=${!!this._claim}></textarea>`
        : html`<input id=${id} name=${key} type=${type} class="aiux-input aiux-input-sm w-full" .value=${this._form[key] || ''} @input=${this._onInput} ?disabled=${!!this._claim} ?required=${key === 'u_serial_number' || key === 'u_failure_code'} />`}
    </div>`;
  }

  _steps() {
    const st = this._progress?.steps || {submitted: !!this._claim};
    return html`<ol class="aiux-steps aiux-steps-vertical w-full" aria-label=${i18n.getMessage('Agent progress')}>
      ${STEPS.map(([k, label, agent]) => {
        const done = !!st[k];
        return html`<li class="aiux-step ${done ? 'aiux-step-primary' : ''}" data-content=${done ? '✓' : '•'}>
          <span class="flex flex-col items-start text-left">
            <span class="text-sm font-medium">${label()}</span>
            <span class="text-xs text-text-secondary">${agent()}${done ? '' : ` · ${i18n.getMessage('waiting')}`}</span>
          </span>
        </li>`;
      })}
    </ol>`;
  }

  _result() {
    const p = this._progress;
    if (!p) return nothing;
    const c = p.claim;
    return html`<dl class="grid grid-cols-2 gap-2 text-sm">
      <dt class="text-text-secondary">${i18n.getMessage('Claim')}</dt><dd class="font-semibold">${c.number}</dd>
      <dt class="text-text-secondary">${i18n.getMessage('State')}</dt><dd>${c.state}</dd>
      <dt class="text-text-secondary">${i18n.getMessage('Total cost')}</dt><dd>${money(c.total)}</dd>
      <dt class="text-text-secondary">${i18n.getMessage('Production batch')}</dt><dd>${c.batch || '—'}</dd>
      <dt class="text-text-secondary">${i18n.getMessage('Supplier')}</dt><dd class="break-words">${c.supplier || '—'}</dd>
      <dt class="text-text-secondary">${i18n.getMessage('Plant')}</dt><dd class="break-words">${c.facility || '—'}</dd>
      <dt class="text-text-secondary">${i18n.getMessage('Recoverable')}</dt><dd>${c.eligible ? money(c.recoverable) : '—'}</dd>
      ${p.pattern ? html`<dt class="text-text-secondary">${i18n.getMessage('Failure pattern')}</dt>
        <dd>${i18n.getMessage('{0} · {1} claims · {2}', [p.pattern.number, String(p.pattern.claims), money(p.pattern.exposure)])}</dd>` : nothing}
    </dl>
    ${p.done ? html`<div class="mt-4 flex flex-wrap gap-2">
      <a class="aiux-btn aiux-btn-primary aiux-btn-sm" href="./recovery">${i18n.getMessage('Review recovery requests')}</a>
      <a class="aiux-btn aiux-btn-primary aiux-btn-outline aiux-btn-sm" href="./patterns">${i18n.getMessage('Open failure pattern')}</a>
      <a class="aiux-btn aiux-btn-primary aiux-btn-outline aiux-btn-sm" href="./quality">${i18n.getMessage('Quality investigations')}</a>
    </div>` : nothing}`;
  }

  render() {
    return html`
      <p class="sr-only" aria-live="polite">${this._announce}</p>
      <div class="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_22rem]">
        <form class="aiux-card border border-base-300 bg-base-100 shadow-sm" @submit=${this._onSubmit} aria-labelledby="wisr-claim-h">
          <div class="aiux-card-body gap-4 p-5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 id="wisr-claim-h" class="aiux-card-title text-base">${i18n.getMessage('Dealer warranty claim')}</h2>
              <span class="aiux-badge aiux-badge-primary aiux-badge-outline aiux-badge-sm">${i18n.getMessage('Pre-filled for the demo')}</span>
            </div>
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">${FIELDS.map(f => this._field(f))}</div>
            ${this._error ? html`<div class="aiux-alert aiux-alert-error aiux-alert-soft" role="alert">${this._error}</div>` : nothing}
            ${this._claim ? nothing : html`
              <div class="space-y-2">
                <button type="button" class="aiux-btn aiux-btn-outline aiux-btn-sm"
                  ?disabled=${this._checking || this._submitting} @click=${this._checkEvidence}>
                  ${i18n.getMessage('Check diagnostic evidence')}
                </button>
                <div role="status" aria-live="polite">
                  ${this._checking ? i18n.getMessage('Checking the repair note…') : nothing}
                  ${this._evidence ? html`
                    <p>${this._evidence.code ? i18n.getMessage('Suggested code: {0}', [this._evidence.code]) :
                      i18n.getMessage('Manual review required. Check the code before submission.')}</p>
                    ${this._evidence.quote ? html`<blockquote class="border-l-4 pl-3">${this._evidence.quote}</blockquote>` : nothing}
                  ` : nothing}
                </div>
                ${this._evidence?.code ? html`<button type="button" class="aiux-btn aiux-btn-sm"
                  @click=${() => { this._form = {...this._form, u_failure_code: this._evidence.code}; this._evidence = null; }}>
                  ${i18n.getMessage('Use suggested code')}
                </button>` : nothing}
                ${this._evidence ? html`<button type="button" class="aiux-btn aiux-btn-sm"
                  @click=${() => { this._evidence = null; }}>${i18n.getMessage('Keep manual entry')}</button>` : nothing}
              </div>`}
            <div class="aiux-card-actions justify-end">
              ${this._claim
                ? html`<button type="button" class="aiux-btn aiux-btn-ghost aiux-btn-sm" @click=${this._reset}>${i18n.getMessage('New claim')}</button>`
                : html`<button type="submit" class="aiux-btn aiux-btn-primary aiux-btn-sm" ?disabled=${this._submitting}>
                    ${this._submitting ? html`<span class="aiux-loading aiux-loading-spinner aiux-loading-xs" aria-hidden="true"></span>` : nothing}
                    ${i18n.getMessage('Submit claim')}
                  </button>`}
            </div>
          </div>
        </form>
        <section class="aiux-card border border-base-300 bg-base-100 shadow-sm" aria-labelledby="wisr-prog-h">
          <div class="aiux-card-body gap-4 p-5">
            <h2 id="wisr-prog-h" class="aiux-card-title text-base">${i18n.getMessage('Claim processing steps')}</h2>
            ${this._steps()}
            ${this._result()}
          </div>
        </section>
      </div>`;
  }
}
