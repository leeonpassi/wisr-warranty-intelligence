// Global background script. Review the preview first. Bind one approved assistant only.
(function (assistant, apply) {
  var experience = new GlideRecord('sys_aix_experience');
  if (!gs.hasRole('admin') || !experience.get('f8930a8418881d716f3e4c086cc48fb8') ||
      experience.getValue('sys_scope') !== 'aad7aa1d2059435cb9807033dc75991c') throw Error('Verify hosted WISR installation');
  var deployment = new GlideRecord('sys_now_assist_deployment');
  if (!/^[a-f0-9]{32}$/.test(assistant) || !deployment.get(assistant) || deployment.getValue('active') != '1')
    throw Error('Set the approved active assistant deployment ID');
  var channel = new GlideRecord('sys_now_assist_deployment_channel');
  channel.addQuery('document_table', 'sys_aix_experience');
  channel.addQuery('document_id', experience.getUniqueValue());
  channel.addQuery('experience', 'ai_native_chat');
  channel.query();
  if (channel.next()) {
    if (channel.getRowCount() !== 1 || channel.getValue('now_assist_deployment') !== assistant || channel.getValue('active') != '1')
      throw Error('Inspect existing WISR channels. No edits made.');
    return gs.info('WISR already bound to this deployment');
  }
  gs.info('WISR channel for ' + experience.getDisplayValue() + ' using ' + deployment.getDisplayValue());
  if (apply !== true) return;
  channel.initialize();
  channel.setValue('document_table', 'sys_aix_experience');
  channel.setValue('document_id', experience.getUniqueValue());
  channel.setValue('experience', 'ai_native_chat');
  channel.setValue('now_assist_deployment', assistant);
  channel.setValue('sys_scope', experience.getValue('sys_scope'));
  channel.setValue('sys_package', experience.getValue('sys_scope'));
  channel.setValue('active', true);
  var id = channel.insert();
  if (!id) throw Error('Channel creation failed. Inspect access and application scope.');
  gs.info('Record this WISR channel for rollback ' + id);
})('REPLACE_WITH_APPROVED_DEPLOYMENT', false);
