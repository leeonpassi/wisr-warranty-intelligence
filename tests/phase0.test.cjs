const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture, read} = require('./fixture.cjs');
const detect = f => f.util.detectPattern('HV Battery Coolant Pump', 'CP-417');

function verifyScenario(f, added) {
  const pattern = detect(f);
  assert.equal(pattern.systemic,true);
  assert.equal(pattern.claims,added ? 88 : 87);
  const totals = f.util.calculateRecovery(pattern.pattern_sys_id);
  assert.equal(totals.total_exposure,added ? 440000 : 435000);
  assert.equal(totals.total_proposed_recovery,added ? 314000 : 310000);
  const byContract = Array.from(totals.by_supplier, s => [
    s.contract,s.claims,s.eligible_claims,s.exposure,s.eligible_cost,s.proposed_recovery
  ]).sort();
  assert.deepEqual(byContract,[
    ['KTS-SQA-2024-006',14,14,50000,50000,30000],
    added ? ['VOL-SQA-2023-014',74,67,390000,355000,284000]
          : ['VOL-SQA-2023-014',73,66,385000,350000,280000]
  ]);
  const excluded=totals.lines.filter(l=>l.reason).map(l=>f.db.u_wisr_claim.find(c=>c.sys_id===l.id));
  assert.equal(excluded.length,7);
  assert.ok(excluded.every(c=>c.u_serial_number.startsWith('VB2303C-')));
}

test('seed is repeatable without duplicates or changing claim data',()=>{
  const f=fixture();
  const before=structuredClone(f.db.u_wisr_claim);
  f.seed();
  assert.deepEqual(f.db.u_wisr_claim,before);
  for (const [name,count] of Object.entries({claim:1250,supplier:2,facility:3,batch:6,contract:2}))
    assert.equal(f.table('u_wisr_'+name).length,count,name);
});

test('two fresh runs reproduce seed, added repair, exclusions and stable recalculation',()=>{
  for (let i=0;i<2;i++) {
    const f=fixture();
    verifyScenario(f,false);
    const source=f.db.u_wisr_claim.find(c=>c.u_serial_number.startsWith('VB2408A-'));
    const claim=new f.Record('u_wisr_claim');
    Object.assign(claim, {
      u_number:'WC-2026-01251',u_component:source.u_component,u_part_number:source.u_part_number,
      u_serial_number:'VB2408A-003117',u_batch:source.u_batch,u_supplier:source.u_supplier,
      u_facility:source.u_facility,u_failure_code:'CP-417',u_repair_date:'2026-12-27',
      u_complete:true,u_parts_cost:4000,u_labor_cost:1000,u_state:'validated'
    });
    f.run('src/business-rules/WISR_Calculate_claim_total.js',{current:new Proxy(claim,{
      get:(obj,k)=>k==='u_number'||k==='u_state'?{nil:()=>false}:obj[k]
    }),previous:null});
    assert.equal(claim.u_total_cost,5000);
    claim.insert();
    verifyScenario(f,true);
    verifyScenario(f,true);
    assert.equal(f.db.u_wisr_failure_pattern.length,1);
    assert.equal(f.db.u_wisr_claim.filter(c=>c.u_pattern).length,88);
  }
});

test('same pattern crosses monitoring to systemic at exactly 25',()=>{
  const f=fixture();
  const cases=f.db.u_wisr_claim.filter(c=>c.u_failure_code==='CP-417');
  for (const c of cases.slice(24)) c.u_failure_code='fixture-other';
  const before=detect(f);
  assert.equal(before.claims,24);
  assert.equal(before.systemic,false);
  assert.equal(before.status,'monitoring');
  cases[24].u_failure_code='CP-417';
  const after=detect(f);
  assert.equal(after.pattern_sys_id,before.pattern_sys_id);
  assert.equal(after.claims,25);
  assert.equal(after.systemic,true);
  assert.equal(after.status,'systemic');
});

test('Kestrel case rejects excess and rolls up a $30,000 settlement',()=>{
  const f=fixture();
  const request=new f.Record('u_wisr_recovery');
  request.u_stage='submitted';
  const id=request.insert();
  const sc=new f.Record('u_wisr_supplier_case');
  sc.u_recovery=id;
  sc.u_amount_claimed=30000;
  const key=sc.insert();
  f.util._member=()=>true;
  f.util.recoveryDetail=ref=>({ref});
  assert.equal(f.util.recordSupplierRecovery(key,30000.01,'accepted').success,false);
  assert.equal(f.db.u_wisr_supplier_case[0].u_amount_recovered,undefined);
  assert.equal(f.util.recordSupplierRecovery(key,30000,'accepted','fixture').ref,id);
  assert.equal(f.util.recordSupplierRecovery(key,30000,'accepted','fixture').ref,id);
  assert.equal(f.util.recordSupplierRecovery(key,1,'accepted','fixture').success,false);
  assert.equal(f.util.recordSupplierRecovery(key,30000,'accepted','other').success,false);
  sc.get(key);
  f.run('src/business-rules/WISR_Track_financial_recovery.js',{current:sc,previous:null});
  request.get(id);
  assert.equal(request.u_recovered,30000);
  assert.equal(request.u_stage,'recovered');
  assert.equal(request.state,3);
});

test('install verifier contains no mutation or engine invocation',()=>{
  const source=read('scripts/04_verify_install.js');
  assert.doesNotMatch(source,/\.(insert|update|deleteRecord|deleteMultiple|updateMultiple|setValue|setProperty|executeNow)\s*\(|new\s+(global\.)?WISRUtil/);
  new (require('node:vm').Script)(source);
});

test('tool requires explicit false and preview leaves domain data unchanged',()=>{
  const f=fixture();
  const p=detect(f);
  const before=structuredClone(f.db);
  for (const value of [undefined,null,true,'invalid','true',false,'false']) {
    const result=f.run('src/ai-agents/tool_WISR_Prepare_Recovery_Package.js',{
      global:{WISRUtil:function(){return f.util}},inputs:{pattern:p.pattern_sys_id,create_requests:value}});
    if (value===false || value==='false') assert.equal(result.total_proposed_recovery,310000);
    else assert.ok(result.error);
  }
  assert.deepEqual(structuredClone(f.db),before);
  assert.equal(f.util.recordSupplierRecovery('missing',5).success,false);
  assert.equal(f.util.createRecoveryRequests(p.pattern_sys_id).success,false);
});

test('invalid dates fail closed and coverage includes the last calendar day',()=>{
  const {util}=fixture();
  assert.equal(util._covered('', '2026-03-04',36),false);
  assert.equal(util._covered('2026-04-04','2026-03-04',36),false);
  assert.equal(util._covered('2024-02-29','2025-02-28',12),true);
  assert.equal(util._covered('2024-02-29','2025-03-01',12),false);
});

test('incomplete and untraced claims stop before calculation',()=>{
  const {util}=fixture();
  const calls=[];
  for (const name of ['validateClaim','traceComponent','findSimilarClaims','detectPattern','initiateQualityInvestigation','calculateRecovery','createRecoveryRequests'])
    util[name]=()=>{calls.push(name);return {complete:false,traced:false,systemic:true,pattern_sys_id:'fixture'}};
  util._claim=()=>({getValue:()=> 'fixture'});
  util.processNewClaim('fixture');
  assert.deepEqual(calls,['validateClaim']);
  util.validateClaim=()=>({complete:true});
  util.processNewClaim('fixture');
  assert.deepEqual(calls,['validateClaim','traceComponent']);
  assert.ok(!calls.includes('createRecoveryRequests'));
});

test('install verifier accepts seed and completed checkpoints, rejects one cent drift',()=>{
  const f=fixture();
  // Platform inventory is a fixture. Business counts and exposure come from the seed.
  const inventory={
    sys_script:6,sys_number:3,sn_aia_agent:7,sn_aia_tool:8,
    sys_app_application:1,sys_report:10,sys_user_group:1,sys_user_grmember:1
  };
  class Inventory {
    constructor(name) { this.name=name; this.rows=f.db[name] || []; }
    addQuery(key,value) { this.rows=this.rows.filter(r=>r[key]===value); }
    addEncodedQuery(query) {
      if (this.name!=='u_wisr_recovery') return;
      for (const condition of query.split('^')) {
        const [key,value]=condition.split('=');
        this.addQuery(key,value);
      }
    }
    addAggregate() {}
    setGroup() {}
    query() {}
    next() { return true; }
    getAggregate(op,key) {
      return op==='COUNT' ? inventory[this.name] ?? this.rows.length :
        this.rows.reduce((amount,r)=>amount+r[key],0);
    }
  }
  function verify() {
    const before=structuredClone(f.db);
    let output;
    f.run('scripts/04_verify_install.js',{
      GlideTableDescriptor:{isValid:()=>true},
      GlideRecord:class {get(){return true} get active(){return true}},
      GlideAggregate:Inventory,
      gs:{getProperty:()=> '25',info:s=>{output=s}}
    });
    assert.deepEqual(structuredClone(f.db),before);
    return output;
  }
  assert.match(verify(),/ALL CHECKS PASSED/);
  f.db.u_wisr_claim.push({u_failure_code:'CP-417',u_total_cost:5000});
  assert.match(verify(),/FAIL  workflow counts/);
  f.db.u_wisr_failure_pattern=[{}];
  f.db.u_wisr_quality_investigation=[{},{}];
  f.db.u_wisr_supplier_case=[{}];
  f.db.u_wisr_recovery=[
    {'u_supplier.u_code':'SUP-KTS',u_stage:'recovered',u_recoverable:'30000',u_recovered:'30000'},
    {'u_supplier.u_code':'SUP-VOL',u_stage:'pending_approval',u_recoverable:'284000'}
  ];
  assert.match(verify(),/ALL CHECKS PASSED/);
  f.db.u_wisr_claim.at(-1).u_total_cost+=0.01;
  assert.match(verify(),/FAIL  CP-417 count and exposure/);
  f.db.u_wisr_recovery[0].u_recovered='29999.99';
  assert.match(verify(),/FAIL  Kestrel recovery/);
});
