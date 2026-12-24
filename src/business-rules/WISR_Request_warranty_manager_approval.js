/*
 * Business Rule: WISR - Request warranty manager approval
 * Table: u_wisr_recovery | When: after | Insert: true | Update: true | Order: 100
 * Condition: current.u_stage == 'pending_approval' && (previous == null || previous.u_stage != 'pending_approval' || current.u_recoverable.changes())
 * Creates approval requests for WISR Warranty Managers when a recovery package is proposed.
 */
(function executeRule(current, previous) {
  var grp = new GlideRecord('sys_user_group'); if (!grp.get('name', 'WISR Warranty Managers')) return;
  var m = new GlideRecord('sys_user_grmember'); m.addQuery('group', grp.getUniqueValue()); m.query();
  while (m.next()) {
    var a = new GlideRecord('sysapproval_approver'); a.addQuery('sysapproval', current.getUniqueValue()); a.addQuery('approver', m.getValue('user')); a.addQuery('state', 'requested'); a.query();
    if (a.next()) continue;
    a.initialize(); a.sysapproval = current.getUniqueValue(); a.source_table = 'u_wisr_recovery'; a.document_id = current.getUniqueValue(); a.approver = m.getValue('user'); a.state = 'requested'; a.insert();
  }
  current.approval = 'requested'; current.setWorkflow(false); current.update();
})(current, previous);