/* global GlideRecordSecure */
// Shared WISR server script. Every action delegates to global.WISRUtil so the
// numbers shown in the app are the same ones the business rules and AI agents use.
export default function server(data, _options, input) {
  var action = (input && input.action) || 'summary';


  function fail(msg) {
    data.isError = true;
    data.errorMessage = String(msg);
  }

  try {
    var u = new global.WISRUtil();
    if (action === 'summary') {
      data.summary = u.executiveSummary();
      var batches = [];
      var ga = new GlideAggregate('u_wisr_claim');
      ga.addQuery('u_failure_code', 'CP-417');
      ga.addNotNullQuery('u_batch');
      ga.addAggregate('COUNT');
      ga.addAggregate('SUM', 'u_total_cost');
      ga.groupBy('u_batch');
      ga.orderByAggregate('COUNT');
      ga.query();
      var ids = [];
      while (ga.next()) {
        ids.push(ga.getValue('u_batch'));
        batches.push({
          batch: gs.getMessage('Unavailable'),
          claims: parseInt(ga.getAggregate('COUNT'), 10) || 0,
          cost: parseFloat(ga.getAggregate('SUM', 'u_total_cost')) || 0
        });
      }
      var batch = new GlideRecordSecure('u_wisr_batch');
      if (ids.length) {
        batch.addQuery('sys_id', 'IN', ids.join(','));
        batch.query();
        while (batch.next()) {
          var row = batches[ids.indexOf(batch.getUniqueValue())];
          if (!row) continue;
          row.batch = batch.getValue('u_batch_number') || row.batch;
          row.supplier = batch.getDisplayValue('u_supplier');
          row.plant = batch.getDisplayValue('u_facility');
          row.part = batch.getValue('u_part_number');
          row.erp = batch.getValue('u_erp_reference');
          row.produced = batch.getValue('u_production_date');
        }
      }
      data.batches = batches.sort(function(a, b) { return b.claims - a.claims; });
      var exp = new GlideAggregate('u_wisr_claim');
      exp.addQuery('u_failure_code', 'CP-417');
      exp.addAggregate('COUNT');
      exp.addAggregate('SUM', 'u_total_cost');
      exp.setGroup(false);
      exp.query();
      if (exp.next()) {
        data.related = {
          claims: parseInt(exp.getAggregate('COUNT'), 10) || 0,
          exposure: parseFloat(exp.getAggregate('SUM', 'u_total_cost')) || 0
        };
      }
    } else if (action === 'status') {
      data.status = u.demoStatus();
      data.canReset = gs.hasRole('admin') && !!data.status.live_claim && data.status.recovery_requests === 2 && data.status.investigations === 2;
    } else if (action === 'resetScenario') {
      if (!gs.hasRole('admin') || input.confirmation !== 'RESET' ||
          !new global.WISRDemoReset().run(String(input.claimId), input.confirmation)) {
        fail(gs.getMessage('Reset blocked. Check the administrator session and the demo claim, then refresh.'));
        return;
      }
      data.status = u.demoStatus();
      data.count = u.executiveSummary().total_claims;
    } else if (action === 'trace') {
      var serial = String(input.serial || '');
      if (!/^[A-Z0-9]+-[0-9]{6}$/.test(serial)) return fail(gs.getMessage('Invalid serial'));
      var source = new GlideRecordSecure('u_wisr_batch');
      source.addQuery('u_serial_from', 'STARTSWITH', serial.split('-')[0] + '-');
      source.query();
      while (source.next()) {
        if (serial >= source.getValue('u_serial_from') && serial <= source.getValue('u_serial_to')) {
          data.result = {serial: serial, batch: source.getValue('u_batch_number'), supplier: source.getDisplayValue('u_supplier'), plant: source.getDisplayValue('u_facility'), part: source.getValue('u_part_number')};
          return;
        }
      }
      fail(gs.getMessage('No matching batch'));
    } else if (action === 'submitScenario' || action === 'submitClaim') {
      if (action === 'submitScenario' && (!gs.hasRole('admin') || u.demoStatus().live_claim)) return fail(gs.getMessage('An administrator must start with a clean scenario.'));
      var r = u.submitDemoClaim(input.fields || {});
      if (!r.success) fail(r.error); else data.result = r;
    } else if (action === 'claimProgress') {
      var p = u.claimProgress(input.claim);
      if (!p.success) fail(p.error);
      else {
        if (p.claim && /^[a-f0-9]{32}$/.test(p.claim.batch || '')) {
          var ref = new GlideRecordSecure('u_wisr_batch');
          p.claim.batch = ref.get(p.claim.batch) ? ref.getValue('u_batch_number') : '';
        }
        data.result = p;
      }
    } else if (action === 'recoveryList') {
      var list = [];
      var rec = new GlideRecordSecure('u_wisr_recovery');
      rec.orderBy('number');
      rec.setLimit(50);
      rec.query();
      while (rec.next()) list.push(u.recoveryDetail(rec.getUniqueValue()));
      data.items = list;
      var draft = new GlideRecordSecure('u_wisr_failure_pattern');
      draft.addQuery('u_status', 'systemic');
      draft.orderBy('u_number');
      draft.setLimit(1);
      draft.query();
      if (draft.next()) {
        var preview = u.previewApproval(draft.getUniqueValue());
        if (preview.success) data.preview = preview;
      }
    } else if (action === 'requestApproval') {
      var request = u.createRecoveryRequests(input.pattern, input.token);
      if (request.error) fail(request.error);
      else data.result = request;
    } else if (action === 'recoveryDetail') {
      var d = u.recoveryDetail(input.recovery);
      if (!d.success) fail(d.error); else data.result = d;
    } else if (action === 'decide') {
      var dec = u.decideRecovery(input.recovery, input.decision, input.comment || '');
      if (!dec.success) fail(dec.error); else data.result = dec;
    } else if (action === 'recordRecovery') {
      var rr = u.recordSupplierRecovery(input.supplierCase, input.amount, input.response, input.creditMemo || '');
      if (!rr.success) fail(rr.error); else data.result = rr;
    } else if (action === 'patterns') {
      var pats = [];
      var pg = new GlideRecordSecure('u_wisr_failure_pattern');
      pg.orderByDesc('u_claim_count');
      pg.setLimit(20);
      pg.query();
      while (pg.next()) {
        pats.push({
          sys_id: pg.getUniqueValue(),
          number: pg.getValue('u_number'),
          component: pg.getValue('u_component'),
          code: pg.getValue('u_failure_code'),
          status: pg.getDisplayValue('u_status'),
          claims: parseInt(pg.getValue('u_claim_count'), 10) || 0,
          exposure: parseFloat(pg.getValue('u_exposure')) || 0,
          recovery: parseFloat(pg.getValue('u_potential_recovery')) || 0,
          summary: pg.getValue('u_summary')
        });
      }
      data.items = pats;
    } else {
      fail(gs.getMessage('Unknown action'));
    }
  } catch (e) {
    gs.error('WISR AIUX server ' + action + ': ' + e.message);
    fail(gs.getMessage('Unable to complete the warranty request'));
  }
}
