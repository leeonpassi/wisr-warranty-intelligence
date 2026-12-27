/*
 * Business Rule: WISR - Analyze new dealer claim
 * Table: u_wisr_claim | When: async | Insert: true | Update: false | Order: 200
 * Condition: current.u_state == 'submitted'
 * Runs intake validation, traceability, similar-claim search, pattern detection; if systemic, opens a quality investigation and previews recovery.
 */
(function executeRule(current, previous) {
  var res = new WISRUtil().processNewClaim(current.getUniqueValue());
  gs.info('WISR intake ' + JSON.stringify({claim:current.getUniqueValue(),complete:!!res.intake.complete,
    traced:!!(res.trace && res.trace.traced),systemic:!!(res.pattern && res.pattern.systemic),
    reviewRequired:!!(res.recovery && !res.recovery.error)}));
})(current, previous);