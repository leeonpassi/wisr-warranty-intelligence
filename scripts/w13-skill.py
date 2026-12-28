"""Emit an instance-bound, compare-before-write Global script for W13 only."""
from pathlib import Path
import json
import os
import re
import xml.etree.ElementTree as ET

server = next(x for x in ET.parse('build/W13.xml').getroot()
              if x.findtext('target_name') == 'W13Util')
obj = ET.fromstring(server.findtext('payload'))[0]
old = obj.findtext('script')
start = old.index('  _nowAssist: function')
end = old.index('  submitDemoClaim:', start)
adapter = Path('isolated/evidence.js').read_text().strip()
cap, cfg = [os.environ[k] for k in ('W13_CAPABILITY','W13_SKILL_CONFIG')]
assert all(re.fullmatch('[a-f0-9]{32}',v) for v in (cap,cfg))
adapter = adapter.replace('W13_CAPABILITY',cap).replace('W13_SKILL_CONFIG',cfg)
new = old[:start]+'  inspectNote: function(raw) {\n'+adapter+'\n    return inspectRepair(this,raw);\n  },\n\n'+old[end:]
Path('build/W13Util.js').write_text(new)
Path('build/W13-bind.js').write_text("""(function(){
  var c=new GlideRecord('sys_one_extend_capability'), s=new GlideRecord('sn_nowassist_skill_config');
  if(!c.get('%s') || !s.get('%s') || c.getValue('name')!='W13 Repair Evidence' ||
     s.getValue('name')!='W13 Repair Evidence') throw Error('Check skill identity');
  var g=new GlideRecord('sys_script_include');
  if(!g.get('%s') || g.getValue('api_name')!='global.W13Util' || !g.canWrite()) throw Error('Check isolated utility');
  var old=%s;
  if(g.getValue('script').replace(/\\r/g,'').trim()!==old.trim()) throw Error('Stop on local drift');
  var updated=old.replace(%s,%s);
  if(updated===old) throw Error('No replacement');
  g.setValue('script',updated);
  gs.info('W13 binding '+g.update());
})();""" % (cap,cfg,obj.findtext('sys_id'),json.dumps(old),json.dumps(old[start:end]),json.dumps(new[start:new.index('  submitDemoClaim:')])))
