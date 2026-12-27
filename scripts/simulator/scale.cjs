// Local CPU replay of hot, already-linked cohorts, not an instance load generator.
const assert=require('node:assert/strict');
const {fixture}=require('../../tests/fixture.cjs');
const {performance}=require('node:perf_hooks');
function run(size) {
  const {db,util}=fixture();
  const detect=()=>util.detectPattern('HV Battery Coolant Pump','CP-417');
  const {pattern_sys_id:id}=detect();
  const sample=db.u_wisr_claim.find(c=>c.u_serial_number.startsWith('VB2408A-'));
  const other=db.u_wisr_claim.find(c=>!c.u_pattern);
  const count=size*0.8;
  db.u_wisr_claim.splice(0);
  for(let i=0;i<size;i++){
    db.u_wisr_claim.push({...i<count?sample:other,sys_id:'claim'+i,u_number:'W'+i,
      u_total_cost:1,u_parts_cost:1,u_labor_cost:0});
  }
  const start=performance.now();
  const p=detect();
  const afterScan=performance.now();
  const calc=util.calculateRecovery(id);
  const end=performance.now();
  assert.equal(p.claims,count);
  assert.equal(calc.total_exposure,count);
  assert.equal(calc.total_proposed_recovery,count*0.8);
  assert.equal(calc.lines.reduce((n,l)=>n+Math.round(100*l.amount),0),count*80);
  return {size,count,scan:Math.round(afterScan-start),calc:Math.round(end-afterScan)};
}
console.log('# Synthetic hot-cohort replay\n');
console.log('One local Node process and in-memory Glide fixture. Each dataset contains 80% prelinked CP-417 rows, copied from a qualifying batch with unique test IDs and a one-dollar cost. Timings exclude seeding and deployment. They are not ServiceNow SLAs.\n');
console.log('| Claims | In cohort | Scan ms | Calculation ms | Drift in cents |\n|---:|---:|---:|---:|---:|');
for (const n of [1000,10000,100000]){
  const row=run(n);
  console.log('|',n,'|',row.count,'|',row.scan,'|',row.calc,'| 0 |');
}
