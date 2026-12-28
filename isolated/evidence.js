function inspectRepair(u, raw) {
  var manual = {status: 'manual'};
  var id = 'W13_CAPABILITY';
  var config = 'W13_SKILL_CONFIG';
  if (!id || !config || !gs.hasRole('admin') || !gs.getUser().isMemberOf('W13 Quality Engineering')) return manual;
  if (typeof raw !== 'string' || !raw.trim() || raw.length > 1000) return manual;
  var note = raw.replace(/; /g, '. ').replace(/\b[A-Z0-9]{17}\b/gi, '[VIN]')
    .replace(/\S+@\S*[^\s.]/g, '[email]').replace(/\+?\d[\d ()-]{7,}\d/g, '[phone]');
  try {
    var result = sn_one_extend.OneExtendUtil.execute({mode: 'sync', executionRequests: [{
      capabilityId: id, meta: {skillConfigId: config}, payload: {sentences: JSON.stringify(note.split('. '))}
    }]});
    var item = result.capabilities[id];
    if (result.status !== 'completed' || item.status !== 'success') return manual;
    var envelope = JSON.parse(item.response);
    var prediction = JSON.parse(envelope.model_output);
    return u._evidence(note, prediction);
  } catch (ignored) {
    return manual;
  }
}
