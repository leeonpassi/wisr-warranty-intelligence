// Server-only helper for the hosted training instance. The browser cannot choose a table or query.
var WISRDemoReset = Class.create();
WISRDemoReset.prototype = {
  run: function(claimId, confirmation) {
    if (!gs.hasRole('admin') || !gs.getSession().isInteractive() ||
        !gs.getProperty('instance_name') || gs.getProperty('instance_name') !== gs.getProperty('wisr.demo.reset_instance', '') ||
        confirmation !== 'RESET' || !/^[a-f0-9]{32}$/.test(String(claimId))) return false;
    var cutoff = gs.getProperty('wisr.demo.seeded_on', '');
    if (!cutoff || cutoff !== gs.getProperty('wisr.demo.reset_cutoff', '')) return false;
    var live = new GlideRecord('u_wisr_claim');
    live.addQuery('sys_created_on', '>', cutoff);
    live.query();
    if (live.getRowCount() !== 1 || !live.next() || live.getUniqueValue() !== claimId ||
        live.getValue('u_serial_number') !== 'VB2408A-003117' ||
        live.getValue('u_failure_code') !== 'CP-417' || Number(live.getValue('u_total_cost')) !== 5000) return false;
    var pid = live.getValue('u_pattern');
    var pattern = new GlideRecord('u_wisr_failure_pattern');
    if (!pid || !pattern.get(pid) || pattern.getValue('u_failure_code') !== 'CP-417') return false;
    var seed = new GlideAggregate('u_wisr_claim');
    seed.addQuery('sys_created_on','<=',cutoff);
    seed.addAggregate('COUNT'); seed.query();
    if (!seed.next() || Number(seed.getAggregate('COUNT')) !== 1250) return false;
    var linked = new GlideRecord('u_wisr_claim');
    linked.addQuery('u_pattern',pid);
    linked.query();
    if (linked.getRowCount() !== 88) return false;
    var requests = new GlideRecord('u_wisr_recovery');
    requests.addQuery('u_pattern',pid); requests.query();
    var ids = [];
    while (requests.next()) ids.push(requests.getUniqueValue());
    if (ids.length !== 2) return false;
    var investigations = new GlideRecord('u_wisr_quality_investigation');
    investigations.addQuery('u_pattern',pid); investigations.query();
    if (investigations.getRowCount() !== 2) return false;
    function remove(gr) {
      gr.setWorkflow(false);
      if (!gr.deleteRecord()) throw new Error('WISR reset stopped on '+gr.getTableName());
    }
    function children(table, field) {
      var gr = new GlideRecord(table);
      if (!gr.isValidField(field)) throw new Error('Missing WISR relationship');
      gr.addQuery(field,'IN',ids.join(','));
      gr.query();
      while (gr.next()) remove(gr);
    }
    gs.info('WISR demo reset by '+gs.getUserName()+' for '+live.getValue('u_number'));
    children('sysapproval_approver','sysapproval');
    children('u_wisr_supplier_case','u_recovery');
    while (investigations.next()) remove(investigations);
    for (var i=0; i<ids.length; i++) {
      var rec = new GlideRecord('u_wisr_recovery');
      if (rec.get(ids[i])) remove(rec);
    }
    while (linked.next()) {
      if (linked.getUniqueValue() === claimId) continue;
      linked.setWorkflow(false);
      linked.autoSysFields(false);
      linked.setValue('u_pattern','');
      linked.setValue('u_recovery_eligible',false);
      linked.setValue('u_recoverable_amount','');
      if (!linked.update()) throw new Error('WISR failed to clear a seed link');
    }
    remove(live);
    remove(pattern);
    return true;
  },
  type: 'WISRDemoReset'
};
