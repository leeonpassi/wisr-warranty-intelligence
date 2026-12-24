/* AI Agent Tool: WISR Get Supplier Contract
 * Retrieves active supplier quality agreement terms: recovery rate, coverage period, covered failure codes, notice period, cap and obligations.
 * Inputs: [{"description":"Supplier name, code (e.g. SUP-VOL) or sys_id","mandatory":true,"name":"supplier"},{"description":"Optional component name filter","mandatory":false,"name":"component"}]
 */
(function(inputs) { return new global.WISRUtil().getSupplierContract(inputs.supplier, inputs.component || ''); })(inputs);
