/* AI Agent Tool: WISR Prepare Recovery Package
 * Applies contract rules to the pattern's claims (coverage window, covered codes, rate, cap), and creates supplier recovery requests pending warranty manager approval.
 * Inputs: [{"description":"Failure pattern number or sys_id","mandatory":true,"name":"pattern"},{"description":"true to create recovery requests; false to only calculate","mandatory":false,"name":"create_requests"}]
 */
(function(inputs) { var u = new global.WISRUtil(); return (String(inputs.create_requests) == 'false') ? u.calculateRecovery(inputs.pattern) : u.createRecoveryRequests(inputs.pattern); })(inputs);
