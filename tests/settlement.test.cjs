const {RecoveryLab}=require('../scripts/simulator/ledger.cjs');
const {fixture}=require('./fixture.cjs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const revision={id:'K1',bucket:'KTS/2026/USD',cap:50000000,author:'analyst',manager:'manager',cents:3000000};

test('seeded Kestrel amount survives lost reply and restart, partial, duplicate and reversal',t=>{
  const {util}=fixture();
  const p=util.detectPattern('HV Battery Coolant Pump','CP-417');
  const k=util.calculateRecovery(p.pattern_sys_id).by_supplier.find(s=>s.contract.startsWith('KTS'));
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'wisr-'));
  const files=['local','remote'].map(x=>path.join(dir,x));
  let db=new RecoveryLab(...files);
  t.after(()=>{db.close();files.forEach(f=>fs.unlinkSync(f));fs.rmdirSync(dir);});
  db.reserve({...revision,cents:Math.round(k.proposed_recovery*100)});
  assert.throws(()=>db.decide('K1','analyst',true));
  db.decide('K1','manager',true);
  assert.throws(()=>db.decide('K1','manager',true));
  assert.throws(()=>db.deliver('K1',0,'lost'),/lost/);
  assert.deepEqual(db.reconcile(),['K1']);
  db.close();
  db=new RecoveryLab(...files);
  assert.throws(()=>db.deliver('K1',59),/Leased/);
  assert.equal(db.deliver('K1',60),'sent');
  assert.equal(db.deliver('K1',61),'sent');
  assert.equal(db.erp.prepare('SELECT count(*) n FROM receipt').get().n,1);
  const input={id:'K1',memo:'A',actor:'finance',cents:1200000};
  db.post(input);
  assert.equal(db.post(input).paid,1200000);
  assert.throws(()=>db.post({...input,cents:1}),/Conflicting/);
  assert.equal(db.post({...input,memo:'B',cents:1800000}).open,0);
  const reverse={...input,original:'B',memo:'C',cents:300000};
  assert.throws(()=>db.post(reverse),/reviewer/);
  assert.deepEqual(db.post({...reverse,reviewer:'second'}),{paid:2700000,open:300000});
  assert.throws(()=>db.post({...reverse,reviewer:'second',memo:'D',cents:1600000}),/reversal/);
  assert.deepEqual(db.reconcile(),[]);
});

test('shared cap, rejection release, amendment, crash, retries and discrepancy queue',t=>{
  const db=new RecoveryLab();
  t.after(()=>db.close());
  db.reserve(revision);
  const other={...revision,id:'K2',cents:49000000};
  assert.throws(()=>db.reserve(other),/Cap/);
  db.decide('K1','manager',false);
  db.reserve(other);
  db.decide('K2','manager',true);
  db.reserve({...revision,id:'K3',prior:'K2',cents:1000000});
  assert.equal(db.revision('K2').cents,49000000);
  assert.throws(()=>db.deliver('K2',0,'crash'),/stopped/);
  assert.equal(db.deliver('K2',60,'unavailable'),'retry');
  assert.equal(db.deliver('K2',360,'unavailable'),'retry');
  assert.equal(db.deliver('K2',2160,'unavailable'),'hold');
  assert.deepEqual(db.reconcile(),['K2']);
  assert.throws(()=>db.post({id:'K2',memo:'X',actor:'finance',cents:1}),/Unmatched/);
});

test('a mismatched ERP amount never becomes an acknowledged submission',t=>{
  const db=new RecoveryLab();
  t.after(()=>db.close());
  db.reserve(revision);
  db.decide('K1','manager',true);
  db.erp.prepare('INSERT INTO receipt VALUES (?,?)').run('K1',1);
  assert.equal(db.deliver('K1',1),'hold');
  assert.deepEqual(db.reconcile(),['K1']);
});
