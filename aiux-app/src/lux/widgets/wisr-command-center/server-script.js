/* global GlideRecordSecure */
// Shared WISR server script. Every action delegates to global.WISRUtil so the
// numbers shown in the app are the same ones the business rules and AI agents use.
export default function server(data, _options, input) {
  var action = (input && input.action) || 'summary';
  var u = new global.WISRUtil();

  function fail(msg) {
    data.isError = true;
    data.errorMessage = String(msg);
  }

  try {
    if (action === 'summary') {
      data.summary = u.executiveSummary();
      data.status = u.demoStatus();
      var batches = [];
      var ga = new GlideAggregate('u_wisr_claim');
      ga.addQuery('u_failure_code', 'CP-417');
      ga.addNotNullQuery('u_batch');
      ga.addAggregate('COUNT');
      ga.addAggregate('SUM', 'u_total_cost');
      ga.groupBy('u_batch');
      ga.orderByAggregate('COUNT');
      ga.query();
      while (ga.next()) {
        batches.push({
          batch: ga.getDisplayValue('u_batch'),
          claims: parseInt(ga.getAggregate('COUNT'), 10) || 0,
          cost: parseFloat(ga.getAggregate('SUM', 'u_total_cost')) || 0
        });
      }
      data.batches = batches.reverse();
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
    } else if (action === 'submitClaim') {
      var r = u.submitDemoClaim(input.fields || {});
      if (!r.success) fail(r.error); else data.result = r;
    } else if (action === 'claimProgress') {
      var p = u.claimProgress(input.claim);
      if (!p.success) fail(p.error); else data.result = p;
    } else if (action === 'recoveryList') {
      var list = [];
      var rec = new GlideRecordSecure('u_wisr_recovery');
      rec.orderBy('number');
      rec.setLimit(50);
      rec.query();
      while (rec.next()) list.push(u.recoveryDetail(rec.getUniqueValue()));
      data.items = list;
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
    fail(gs.getMessage('Something went wrong') + ': ' + e.message);
  }
}
