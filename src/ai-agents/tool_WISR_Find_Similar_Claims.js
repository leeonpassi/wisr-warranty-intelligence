/* AI Agent Tool: WISR Find Similar Claims
 * Finds historical warranty claims with the same component and failure code, grouped by production batch, and says whether the systemic threshold is reached.
 * Inputs: [{"description":"Warranty claim number or sys_id","mandatory":true,"name":"claim_number"}]
 */
(function(inputs) { return new global.WISRUtil().findSimilarClaims(inputs.claim_number, 10); })(inputs);
