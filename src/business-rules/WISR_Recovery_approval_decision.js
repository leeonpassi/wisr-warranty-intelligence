/*
 * Business Rule: WISR - Recovery approval decision
 * Table: sysapproval_approver | When: after | Insert: false | Update: true | Order: 100
 * Condition: current.source_table == 'u_wisr_recovery' && current.state.changes() && (current.state == 'approved' || current.state == 'rejected')
 * Moves the recovery request to Approved/Rejected when the warranty manager decides.
 */
(function executeRule(current, previous) {
  var r = new GlideRecord('u_wisr_recovery'); if (!r.get(current.getValue('document_id') || current.getValue('sysapproval'))) return;
  if (r.getValue('u_stage') != 'pending_approval') return;
  var util = new WISRUtil();
  if (current.getValue('approver') != gs.getUserID() || r.getValue('sys_created_by') == gs.getUserName() ||
      !util._canApprove() || (current.getValue('state') == 'approved' && !util.currentProposal(r))) {
    gs.warn('WISR held decision for reconciliation: ' + r.getUniqueValue());
    return;
  }
  r.approval = current.getValue('state'); r.u_stage = current.getValue('state');
  r.work_notes = 'Recovery ' + current.getValue('state') + ' by ' + current.approver.getDisplayValue() + (current.comments.nil() ? '' : ': ' + current.comments.getJournalEntry(1));
  r.update();
  var o = new GlideRecord('sysapproval_approver'); o.addQuery('sysapproval', r.getUniqueValue()); o.addQuery('state', 'requested'); o.query(); while (o.next()) { o.state = 'not_required'; o.update(); }
})(current, previous);