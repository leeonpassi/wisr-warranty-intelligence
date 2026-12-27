/* AI Agent Tool: WISR Prepare Recovery Package. Preview only. */
(function(inputs) {
  if (!inputs || (inputs.create_requests !== false && inputs.create_requests !== 'false'))
    return {error:'Preview requires explicit false. Confirm in the recovery workspace.'};
  var result = new global.WISRUtil().calculateRecovery(inputs.pattern);
  delete result.lines;
  return result;
})(inputs);
