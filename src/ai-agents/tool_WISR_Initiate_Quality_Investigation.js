/* AI Agent Tool: WISR Initiate Quality Investigation
 * Opens 8D quality investigations per supplier for a systemic failure pattern, with suspect batches and containment actions.
 * Inputs: [{"description":"Failure pattern number or sys_id","mandatory":true,"name":"pattern"}]
 */
(function(inputs) { return new global.WISRUtil().initiateQualityInvestigation(inputs.pattern); })(inputs);
