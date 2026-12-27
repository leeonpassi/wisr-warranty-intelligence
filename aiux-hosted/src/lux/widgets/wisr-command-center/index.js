import '@servicenow/aiux/aiux-components-chat';
import {openChat, closeChat} from '@servicenow/aiux/aiux-components-nav';
import {DEFAULTS} from '../../utils/claim.js';
import {html, css, nothing, isServer} from 'lit';
import {customElement} from 'lit/decorators.js';
import {repeat} from 'lit/directives/repeat.js';
import {styleMap} from 'lit/directives/style-map.js';
import {AIUXWidgetElement, decorators} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';
import '@servicenow/aiux/aiux-components-score';
import '@servicenow/aiux/aiux-360-degree-visualization';
import {money, num, pct, scoreData, stageBadge} from '../../utils/format.js';

const {name, description, bestFor, chatCompatible, category, server, discoverable, acl} = decorators;

@customElement('x-jdemo-wisr-wisr-demo-command-center')
@name('WISR Command Center')
@description('Warranty exposure, supplier recovery KPIs, failures by production batch, recovery pipeline and open risks for the WISR demo.')
@bestFor('The landing page of the Warranty Intelligence app.')
@chatCompatible(true)
@category('custom')
@server('./server-script.js')
@discoverable(true)
@acl([{decision: 'allow_if', securityAttribute: 'user_is_authenticated', id: 'wisr-widget-auth'}])
export default class WisrCommandCenter extends AIUXWidgetElement {
  static properties = {
    _loading: {state: true},
    _seed: {state: true},
    _draftFailed: {state: true},
    _starting: {state: true},
    _error: {state: true},

    _batch: {state: true},
    _node: {state: true},
    _replayed: {state: true},
    _d: {state: true}
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    @container (max-width: 1060px) {
      ul.figures { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      div.wisr-details { grid-template-columns: minmax(0, 1fr); }
    }
    @container (max-width: 550px) {
      ul.figures, dl.wisr-stats { grid-template-columns: minmax(0, 1fr); }
    }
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
    if (isServer) return;
    this._load().then(() => { if (this.isConnected) openChat(); });
  }

  async _load() {
    if (this._fetching) return;
    this._fetching = true;
    this._loading = true;
    try {
      const res = await this.server.get({action: 'summary'});
      if (res.isError) this._error = res.errorMessage;
      else {
        this._replayed = false;
        this._d = res;
        this._error = '';
        this.setAiContext?.({
          scenario: 'WISR dealer warranty claim',
          draft: DEFAULTS,
          failureCode: 'CP-417',
          batches: res.batches,
          recoveries: (res.summary.recovery.requests || []).map(({number, supplier, stage, proposed, recovered}) =>
            ({number, supplier, stage, proposed, recovered}))
        });
      }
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
      <div class="wisr-details mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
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
      <ul class="figures grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label=${i18n.getMessage('Key figures')}>
        <li><aiux-score .data=${scoreData(i18n.getMessage('Related component failures'), related.claims, num(related.claims), 'neutral')}></aiux-score></li>
        <li><aiux-score .data=${scoreData(i18n.getMessage('Warranty exposure'), exposure, money(exposure), 'negative')}></aiux-score></li>
        <li><aiux-score .data=${scoreData(i18n.getMessage('Proposed supplier recovery'), potential, money(potential), 'positive')}></aiux-score></li>
        <li><aiux-score .data=${scoreData(i18n.getMessage('Recovered to date'), r.recovered_to_date || 0, money(r.recovered_to_date || 0), 'positive')}></aiux-score></li>
      </ul>
      <dl class="wisr-stats mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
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

  static aiContext = {description: 'WISR warranty and supplier recovery', bestFor: 'CP-417 dealer claim and batch investigation'};

  static client_tools = {
    wisr_trace_batch: {
      description: 'Trace WISR component serial to production batch, plant and supplier.',
      arguments: [{name: 'serial', type: 'string', required: true, description: 'Component serial such as VB2408A-003117'}],
      definition: async function({serial}) {
        const res = await this.server.get({action: 'trace', serial});
        if (res.result?.batch) this._batch = res.result.batch;
        return res.result || {error: res.errorMessage};
      }
    },
    wisr_knowledge_graph: {
      description: 'Explore the WISR CP-417 knowledge graph. Lists production batches, parts, plants, suppliers, claim counts and supplier recovery requests in USD. Optionally focus a batch.',
      arguments: [{name: 'batch', type: 'string', required: false, description: 'Production batch number'}],
      definition: async function({batch} = {}) {
        await this._load();
        if (this._error || this._fetching) return {error: this._error || 'Refresh pending'};
        const batches = this._d.batches.filter(b => !batch || b.batch === batch);
        if (batch && batches.length) this._batch = batch;
        const requests = this._d.summary.recovery.requests.filter(r => batches.some(b => b.supplier === r.supplier))
          .map(({supplier, number, proposed, recovered, stage_value}) => ({supplier, number, proposed, recovered, stage_value}));
        return {failure: 'CP-417', batches, requests};
      }
    },
    wisr_submit_claim: {
      description: 'Submit the WISR demo dealer claim for VB2408A-003117, CP-417, USD 5000 only on explicit request. Requires user confirmation.',
      arguments: [],
      definition: async function() {
        if (isServer || !window.confirm(i18n.getMessage('Submit Metro EV Motors claim for VB2408A-003117, CP-417, USD 5,000?'))) return {cancelled: true};
        return this._runAction({action: 'submitScenario', fields: DEFAULTS});
      }
    },
    wisr_approve_recovery: {
      description: 'Approve one pending WISR supplier recovery only when explicitly requested by number. Requires user confirmation.',
      arguments: [{name: 'number', type: 'string', required: true, description: 'WREC request number'}],
      definition: async function({number}) {
        await this._load();
        const request = this._d?.summary?.recovery?.requests?.find(r => r.number === number);
        if (request?.stage_value !== 'pending_approval' || this._error || this._fetching) return {error: 'Check current requests'};
        if (isServer || !window.confirm(i18n.getMessage('Approve {0} for {1}, {2}?', [number, request.supplier, money(request.proposed)]))) return {cancelled: true};
        return this._runAction({action: 'decide', recovery: number, decision: 'approved', comment: 'Confirmed in WISR'});
      }
    }
  };

  async _runAction(input) {
    const res = await this.server.get(input);
    if (res.isError) return {error: res.errorMessage};
    await this._load();
    return JSON.parse(JSON.stringify(res.result, (key, value) => typeof value === 'string' && /^[a-f0-9]{32}$/.test(value) ? undefined : value));
  }

  async _guide() {
    if (this._starting || isServer) return;
    this._starting = true;
    try {
      const res = await this.server.get({action: 'status'});
      if (res.isError || !res.status) throw new Error();
      const claim = res.status.live_claim?.number;
      const draft = i18n.getMessage('Review this dealer repair and offer to submit one new claim today. {0}, VIN {1}, {2} km, {3}, part {4}, serial {5}, failure {6}. {7} {8} Parts USD {9}, labor USD {10}.', [
        DEFAULTS.u_dealer, DEFAULTS.u_vin, DEFAULTS.u_mileage, DEFAULTS.u_component,
        DEFAULTS.u_part_number, DEFAULTS.u_serial_number, DEFAULTS.u_failure_code,
        DEFAULTS.u_failure_description, DEFAULTS.u_repair_description, DEFAULTS.u_parts_cost, DEFAULTS.u_labor_cost
      ]);
      const start = claim
        ? i18n.getMessage('Resume claim {0}. Check its current progress. Skip completed steps and never resubmit it.', [claim])
        : draft;
      const searchText = i18n.getMessage('Otto, guide me through the WISR warranty demo in ServiceNow. {0} Take one step per turn. End each reply with a short suggested next action as a button or yes/no question and wait for me. Use live WISR records and business numbers. After submission, trace the batch, then show the CP-417 knowledge graph as a tree linking the pattern to both suppliers and recovery amounts. Next offer to approve only the Kestrel request through my assigned approval. Then offer to record the full demo credit on its supplier case with memo CM-9100045512. Confirm each write first. Let business rules handle related updates. No external posting. Finish with recovered and outstanding totals.', [start]);
      closeChat();
      this._seed = searchText;
      await this.updateComplete;
      this._prepareOpening();

    } catch {
      this._error = i18n.getMessage('Could not read the current scenario. Refresh and try again.');
    } finally {
      this._starting = false;
    }
  }

  // Scope the opening draft to our own native chat. Never send, replace a draft
  // or interact with approval cards. Wait for the connected editor on slow instances.
  async _prepareOpening() {
    const wrapper = this.renderRoot.querySelector('sn-aiux-chat-wrapper');
    function editor(root) {
      const field = root.querySelector('[contenteditable="true"],textarea:not([disabled])');
      if (field && field.getClientRects().length) return field;
      for (const element of root.querySelectorAll('*')) {
        const match = element.shadowRoot && editor(element.shadowRoot);
        if (match) return match;
      }
    }
    for (let attempt = 0; attempt < 100 && wrapper?.isConnected; attempt++) {
      const field = editor(wrapper.shadowRoot || wrapper);
      if (field) {
        if ((field.value || field.innerText || '').trim()) break;
        field.focus();
        if (document.execCommand('insertText', false, this._seed)) return;
        break;
      }
      await new Promise(resolve => setTimeout(resolve, 400));
    }
    this._draftFailed = true;
  }

  _otto() {
    if (this._seed) return html`<section class="mb-5 rounded-xl border border-primary bg-base-100 p-3">
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-xl font-semibold">${i18n.getMessage('Otto · Warranty review')}</h2>
        <button class="aiux-btn aiux-btn-outline aiux-btn-sm" @click=${this._load}>${i18n.getMessage('Refresh figures')}</button>
      </div>
      <p class="my-2 text-sm" role="status">${this._draftFailed ? i18n.getMessage('Otto could not prepare a new message. Check for an existing draft and reload to try again.') : i18n.getMessage('Send the opening message in Otto, then follow the suggestions in this conversation.')}</p>
      <sn-aiux-chat-wrapper class="block h-[65vh] min-h-[430px]" .forceNewConversation=${true} .showHistoryButton=${true}></sn-aiux-chat-wrapper>
    </section>`;
    return html`<section class="mb-5 rounded-xl border border-primary bg-base-100 p-5 shadow-sm">
      <h2 class="text-2xl font-semibold">${i18n.getMessage('Work with Otto')}</h2>
      <p class="my-3">${i18n.getMessage('Start a new conversation with the current dealer case. Otto will suggest each next step and ask before making changes.')}</p>
      <button class="aiux-btn aiux-btn-primary" @click=${this._guide} ?disabled=${this._starting}>${i18n.getMessage('Guide me through WISR')}</button>
      <button class="aiux-btn aiux-btn-outline" @click=${this._load} ?disabled=${this._loading}>${i18n.getMessage('Refresh figures')}</button>
    </section>`;
  }

  _evidence() {
    const rows = this._d?.batches || [];
    const b = rows.find(row => row.batch === this._batch) || rows[0];
    if (!b?.supplier) return nothing;
    const q = this._d.summary?.recovery?.requests?.find(r => r.supplier === b.supplier);
    // These are illustrative connector mappings for the seeded CP-417 story.
    const kestrel = b.part === 'CP-88410-K';
    const contract = kestrel ? 'KTS-SQA-2024-006' : 'VOL-SQA-2023-014';
    const terms = kestrel ? i18n.getMessage('60% within 30 months') : i18n.getMessage('80% within 36 months');
    const expired = b.batch === 'VB-2303-C';
    const settled = q?.stage_value === 'recovered';
    const advice = expired ? i18n.getMessage('Exclude this batch. Its repairs fall outside the 36-month window. Keep the other Voltaris batches in review.')
      : !q ? i18n.getMessage('Submit the dealer claim to trigger pattern analysis. No supplier request exists yet.')
      : settled ? i18n.getMessage('Reconcile the credit against the supplier case. The recovered balance is {0}.', [money(q.recovered)])
      : q.stage_value === 'pending_approval' ? i18n.getMessage('Route {0} to a warranty manager. The {1} proposal covers eligible repairs across this supplier’s batches.', [q.number, money(q.proposed)])
      : q.stage_value === 'rejected' ? i18n.getMessage('Review the rejection before taking further action.')
      : i18n.getMessage('Check the supplier response and match the credit memo before recording recovery.');
    const nodes = [
      {id: 'erp', name: i18n.getMessage('Produced at'), label: b.plant, source: 'SAP S/4HANA', detail: [b.erp, b.produced, b.part].join(' · ')},
      {id: 'quality', name: i18n.getMessage('Reported as'), label: 'CP-417', count: b.claims, source: 'Siemens Teamcenter', detail: i18n.getMessage('{0} pump failures in {1} · {2} exposure', [num(b.claims), b.batch, money(b.cost)])},
      {id: 'contract', name: i18n.getMessage('Covered by'), label: contract, source: 'SAP Ariba', detail: [b.supplier, contract, terms].join(' · ')},
      {id: 'finance', name: i18n.getMessage('Supplied by'), label: b.supplier.split(' ')[0], source: 'SAP Finance', detail: q ? [q.number, q.stage, i18n.getMessage('{0} recovered', [money(q.recovered)])].join(' · ') : i18n.getMessage('No recovery request yet')}
    ];
    const current = nodes.find(n => n.id === this._node) || nodes[0];
    return html`
      <section class="aiux-card mt-4 border border-base-300 bg-base-100 shadow-sm" aria-labelledby="graph-heading">
        <div class="aiux-card-body p-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h2 id="graph-heading" class="aiux-card-title">${i18n.getMessage('Knowledge graph')}</h2>
            <span class="aiux-badge aiux-badge-soft aiux-badge-info">${i18n.getMessage('Simulation · No external connections')}</span>
          </div>
          <p class="text-sm text-text-secondary">${i18n.getMessage('Select a production batch to trace the evidence behind a recovery decision. WISR supplies the figures. External systems and context rules are simulated.')}</p>
          <div class="mt-2 flex flex-wrap gap-2">
            ${rows.filter(r => r.supplier).map(r => html`<button class="aiux-btn aiux-btn-sm ${r === b ? 'aiux-btn-primary' : 'aiux-btn-outline'}" aria-pressed=${r === b ? 'true' : 'false'} @click=${() => { this._batch = r.batch; this._node = 'erp'; this._replayed = false; }}>${r.batch}</button>`)}
          </div>
          <div class="grid grid-cols-1 items-center gap-5 lg:grid-cols-2">
            <aiux-360-degree-visualization
              .entity=${{title: b.batch, overline: b.part, subtitle: money(b.cost)}}
              .relations=${nodes.map(n => ({name: n.name, nodes: [n]}))}
              .selectedNodeId=${current.id}
              @aiux-360-degree-visualization:node-click=${e => { this._node = e.detail.node.id; this._replayed = false; }}
            ></aiux-360-degree-visualization>
            <div class="flex min-w-0 flex-col gap-3">
              <h3 class="text-base font-semibold">${i18n.getMessage('Enterprise integrations')}</h3>
              <div class="grid grid-cols-2 gap-2">
                ${nodes.map(n => html`<button class="aiux-btn aiux-btn-sm ${n === current ? 'aiux-btn-primary' : 'aiux-btn-ghost'}" aria-pressed=${n === current ? 'true' : 'false'} @click=${() => { this._node = n.id; this._replayed = false; }}>${n.source}</button>`)}
              </div>
              <div class="rounded-lg border border-base-300 p-4 text-sm" aria-live="polite">
                <strong>${current.source} · ${current.name} ${current.label}</strong>
                <p class="my-2 break-words">${current.detail}</p>
                <button class="aiux-btn aiux-btn-sm aiux-btn-outline" @click=${() => { this._replayed = !this._replayed; }}>${this._replayed ? i18n.getMessage('Hide exchange') : i18n.getMessage('Simulate lookup')}</button>
                ${this._replayed ? html`<dl class="mt-3 break-words rounded-lg bg-base-200 p-3">
                  <dt class="font-semibold">${i18n.getMessage('Sample request')}</dt><dd>${current.source} · ${b.batch} · ${b.part}</dd>
                  <dt class="mt-2 font-semibold">${i18n.getMessage('Simulated response')}</dt><dd>${current.label} · ${current.detail}</dd>
                </dl>` : nothing}
              </div>
              <div class="rounded-lg bg-base-200 p-4 text-sm" aria-live="polite">
                <h3 class="mb-1 text-base font-semibold">${i18n.getMessage('Context engine · Demo')}</h3>
                <p>${b.supplier} · ${terms}</p><p class="mt-2">${advice}</p>
              </div>
            </div>
          </div>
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
      ${this._otto()}
      ${this._kpis()}
      <div class="wisr-details mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        ${this._batches()}
        ${this._pipeline()}
      </div>
      ${this._risks()}
      ${this._evidence()}
      <div class="mt-4 flex justify-end">
        <button class="aiux-btn aiux-btn-ghost aiux-btn-sm" @click=${this._load} ?disabled=${this._loading} aria-busy=${this._loading ? 'true' : 'false'}>
          ${i18n.getMessage('Refresh')}
        </button>
      </div>`;
  }
}
