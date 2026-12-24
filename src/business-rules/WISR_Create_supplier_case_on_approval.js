/*
 * Business Rule: WISR - Create supplier case on approval
 * Table: u_wisr_recovery | When: after | Insert: false | Update: true | Order: 200
 * Condition: current.u_stage.changesTo('approved')
 * Creates the supplier recovery case and moves the request to Submitted to Supplier.
 */
(function executeRule(current, previous) {
  var res = new WISRUtil().createSupplierCase(current.getUniqueValue());
  gs.info('WISR supplier case: ' + JSON.stringify(res));
})(current, previous);