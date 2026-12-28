// The installation seed remains authoritative. No instance access or user export.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {fixture} = require('../tests/fixture.cjs');
const {db} = fixture();
const data = {};
for (const entity of ['supplier','facility','contract','batch','claim']) {
  data[entity] = db['u_wisr_'+entity].map(row => {
    const {sys_id, ...fields} = row;
    if (entity==='claim') {
      fields.u_number=fields.u_number.replace(/^WC-/,'T13-');
      fields.u_validation_notes=fields.u_validation_notes.replace('WISR','W13');
    }
    return {fixture_id:sys_id,...fields};
  });
}
for (const [key,records] of Object.entries(data)) {
  const ids=new Set(records.map(r=>r.fixture_id));
  assert.equal(ids.size,records.length);
  for (const row of [...data.claim,...data.batch,...data.contract]) {
    const link=row['u_'+key];
    if (link) assert.ok(ids.has(link),key+' orphan '+link);
  }
}
assert.equal(data.claim.length,1250);
const related=data.claim.filter(r=>r.u_failure_code==='CP-417');
assert.equal(related.length,87);
assert.equal(related.reduce((sum,r)=>sum+Math.round(r.u_total_cost*100),0),43500000);
const target='isolated/package/synthetic.json';
const json=JSON.stringify(data,null,2)+'\n';
if(process.argv[2]==='--write') fs.writeFileSync(target,json);
else assert.ok(fs.readFileSync(target,'utf8')===json,'Synthetic export differs from reviewed seed');
console.log('Verified 1,250 synthetic claims and 13 linked master records');
