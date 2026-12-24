/*
 * Business Rule: WISR - Track financial recovery
 * Table: u_wisr_supplier_case | When: after | Insert: false | Update: true | Order: 100
 * Condition: current.u_amount_recovered.changes() || current.u_supplier_response.changes()
 * Rolls recovered amounts from the supplier case up to the recovery request.
 */
(function executeRule(current, previous) {
  var r = new GlideRecord('u_wisr_recovery'); if (!r.get(current.getValue('u_recovery'))) return;
  var got = parseFloat(current.u_amount_recovered) || 0, ask = parseFloat(current.u_amount_claimed) || 0;
  r.u_recovered = got;
  var resp = current.getValue('u_supplier_response');
  if (resp == 'disputed') r.u_stage = 'disputed'; else if (got >= ask && ask > 0) r.u_stage = 'recovered'; else if (got > 0) r.u_stage = 'partial';
  if (r.u_stage == 'recovered') { r.state = 3; }
  r.update();
})(current, previous);