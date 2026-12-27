const {fixture}=require('./fixture.cjs');
const assert=require('node:assert/strict');
const test=require('node:test');
test('manual fallback, offsets and strict evidence contract',()=>{
  const {util}=fixture();
  assert.equal(util.inspectNote('Impeller seized').status,'manual');
  const note='🔧. Impeller seized';
  const evidence=util._evidence(note,{status:'confirmed',index:1});
  assert.equal(evidence.code,'CP-417');
  assert.equal([...note].slice(evidence.start,evidence.end).join(''),evidence.quote);
  for (const output of [null,{status:'confirmed',index:9},{status:'confirmed',index:1,amount:900},
    {status:'confirmed',index:'1'},{status:'confirmed',index:0}])
    assert.equal(util._evidence(note,output).code,null);
  for(const text of ['No impeller seizure','Pump seizure pending','Seized door lock','Pump may be seized'])
    assert.equal(util._evidence(text,{index:0,status:'confirmed'}).code,null);
});

test('confirmed mechanical descriptions can reach the reviewer only with direct evidence',()=>{
  const {util}=fixture();
  const yes={index:0,status:'confirmed'};
  for (const s of ['Impeller stuck','Coolant pump cannot turn','Rotor immobile','Pump shaft frozen'])
    assert.equal(util._evidence(s,yes).code,'CP-417');
  for (const s of ['Check for seized pump','Pump might be locked','Impeller stuck?','Probable pump seizure',
    'Rotor jammed. Test pending','Pump seizure disproved','Door stuck','Pump relay blocked','Pump not seized'])
    assert.equal(util._evidence(s,yes).code,null,s);
});

test('Now Assist panel export omits labels, requires complete predictions and recovers supported findings',()=>{
  const {prompt,score,inputs}=require('../scripts/eval/now-assist.cjs');
  const {util}=fixture();
  for(const variant of ['baseline','guided']){
    const payload=JSON.parse(prompt(variant).split('Notes: ').at(-1));
    assert.equal(payload.length,40);
    assert.ok(payload.every(r=>Object.keys(r).sort().join(',')==='id,sentences'));
  }
  const rows=inputs.map(({row,id,sentences})=>({id,status:row.category,
    index:sentences.findIndex(s=>s.replace(/\.$/,'')===row.span)}));
  assert.throws(()=>score(rows.slice(1)),/Incomplete/);
  assert.throws(()=>score([...rows.slice(1),rows[1]]),/Invalid/);
  assert.throws(()=>score([{...rows[0],index:10},...rows.slice(1)]),/Invalid/);
  assert.equal(score(rows).correct,16);
  assert.equal(score(rows.map(r=>({...r,status:'confirmed'}))).positives,16);
  assert.equal(util._nowAssist(['Synthetic note']),null);
});

test('missing permission or malformed Now Assist response falls back to manual review',()=>{
  const {read}=require('./fixture.cjs');
  const vm=require('node:vm');
  const capability='fixture';
  let req,answer;
  const env={
    Class:{create:()=>function(){}},
    gs:{getProperty:k=>k==='wisr.assist.enabled'?'true':'a'.repeat(32),
        getUser:()=>({isMemberOf:()=>true})},
    GlideRecord:class {
      get(){return true;}
      getValue(k){return k==='active'?'1':capability;}
      definition={getRefRecord:()=>({isValidRecord:()=>true,getValue:()=> 'Generic Prompt - (Now LLM)'})};
    },
    sn_one_extend:{OneExtendUtil:{execute:r=>{req=r;return answer;}}}
  };
  const util=vm.runInNewContext(read('src/script-includes/WISRUtil.js')+'\nnew WISRUtil()',env);
  for (const response of ['bad','[]','[{"id":2,"status":"confirmed","index":0}]']){
    answer={capabilities:{fixture:{response}}};
    assert.equal(util.inspectNote('Pump seized').code,null);
  }
  answer={status:'error',capabilities:{}};
  assert.equal(util.inspectNote('Pump seized').status,'manual');
  answer={capabilities:{fixture:{response:'[{"id":1,"status":"confirmed","index":0}]'}}};
  assert.equal(util.inspectNote('Pump seized. test@example.com').code,'CP-417');
  assert.ok(!JSON.stringify(req).includes('test@example.com'));
});
