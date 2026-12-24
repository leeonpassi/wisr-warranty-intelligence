/* AI Agent Tool: WISR Detect Failure Pattern
 * Creates or updates the failure pattern for a component + failure code, links claims, computes exposure and confirms systemic issues.
 * Inputs: [{"description":"Component name, e.g. HV Battery Coolant Pump","mandatory":true,"name":"component"},{"description":"Failure code, e.g. CP-417","mandatory":true,"name":"failure_code"}]
 */
(function(inputs) { return new global.WISRUtil().detectPattern(inputs.component, inputs.failure_code); })(inputs);
