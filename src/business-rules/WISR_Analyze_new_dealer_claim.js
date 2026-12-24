/*
 * Business Rule: WISR - Analyze new dealer claim
 * Table: u_wisr_claim | When: async | Insert: true | Update: false | Order: 200
 * Condition: current.u_state == 'submitted'
 * Runs intake validation, traceability, similar-claim search, pattern detection; if systemic, opens quality investigation and recovery request.
 */
(function executeRule(current, previous) {
  var res = new WISRUtil().processNewClaim(current.getUniqueValue());
  gs.info('WISR processNewClaim ' + current.u_number + ': ' + JSON.stringify(res));
})(current, previous);