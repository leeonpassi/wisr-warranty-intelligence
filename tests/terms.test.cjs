const test=require('node:test');
const assert=require('node:assert/strict');
const {fixture}=require('./fixture.cjs');
test('serial upper bound, part mismatch and ambiguous batch',()=>{
  const {util,db}=fixture();
  assert.equal(util.resolveSerial('VB2408A-004800'),db.u_wisr_batch[0].sys_id);
  assert.equal(util.resolveSerial('VB2408A-004801'),null);
  assert.equal(util.resolveSerial('VB2408A-000001','other'),null);
  db.u_wisr_batch.push({...db.u_wisr_batch[0],sys_id:'other'});
  assert.equal(util.resolveSerial('VB2408A-000001'),null);
});
test('line allocation reconciles before and after a cap and handles conflicting terms',()=>{
  const {util,db}=fixture();
  const id=util.detectPattern('HV Battery Coolant Pump','CP-417').pattern_sys_id;
  for(const cap of [1500000,12345.67]){
    db.u_wisr_contract[0].u_recovery_cap=cap;
    const calc=util.calculateRecovery(id);
    assert.equal(calc.total_proposed_recovery,Math.min(cap,280000)+30000);
    for (const s of calc.by_supplier) {
      const cents=calc.lines.filter(l=>l.supplier===s.supplier_sys_id).reduce((n,l)=>n+Math.round(l.amount*100),0);
      assert.equal(cents,Math.round(s.proposed_recovery*100));
    }
  }
  db.u_wisr_contract[0].u_covered_failure_codes='CP-4170';
  assert.equal(util.calculateRecovery(id).total_proposed_recovery,30000);
  db.u_wisr_contract.push({...db.u_wisr_contract[0],sys_id:'another'});
  assert.match(util.calculateRecovery(id).error,/Ambiguous/);
});
