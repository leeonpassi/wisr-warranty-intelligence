// Emit one guarded step for operator review. No network access or automatic role switch.
const fs = require('node:fs');
const defaults = fs.readFileSync('aiux-hosted/src/lux/utils/claim.js','utf8')
  .split('export const DEFAULTS = ')[1].split('};')[0]+'}';
const steps = {
  intake: `
    requireCount('claim',1250);
    requireCount('claim',87,'u_failure_code=CP-417');
    requireCount('failure_pattern',0);
    var data=${defaults};
    data.u_repair_date = new GlideDateTime().getLocalDate().getValue();
    gs.info(JSON.stringify(u.submitDemoClaim(data)));`,
  confirm: `
    requireCount('claim',1251);
    requireCount('quality_investigation',2);
    requireCount('recovery',0);
    requireCount('failure_pattern',1);
    var pattern=new GlideRecord('u_w13_failure_pattern');
    if(!pattern.get('u_failure_code','CP-417') || Number(pattern.u_claim_count)!=88 ||
       Number(pattern.u_exposure)!=440000) throw Error('Unexpected pattern');
    var id=pattern.getUniqueValue(), proposal=u.previewApproval(id);
    if(!proposal.token || proposal.suppliers.map(function(s){return s.proposed_recovery;}).sort().join()!='284000,30000')
      throw Error(proposal.error||'Review totals');
    var created=u.createRecoveryRequests(id,proposal.token);
    gs.info(JSON.stringify(created));
    if(created.error) return;
    gs.info('Replay '+u.createRecoveryRequests(id,proposal.token).error);`,
  approve: `
    requireCount('recovery',2);
    requireCount('supplier_case',0);
    var r=new GlideRecord('u_w13_recovery');
    if(!r.get('u_recoverable','30000')) throw Error('Missing request');
    var id=r.getUniqueValue();
    if(gs.getUserName()!=='w13.manager'||!u.recoveryDetail(id).can_approve) throw Error('Assigned reviewer only');
    var decision=u.decideRecovery(id,'approved','W13 synthetic validation');
    gs.info(decision.error||decision.stage);`,
  settle: `
    requireCount('supplier_case',1);
    var sc=new GlideRecord('u_w13_supplier_case');
    if(!sc.get('u_amount_claimed','30000')||sc.getValue('u_sap_credit_memo')) throw Error('Check case');
    var id=sc.getUniqueValue();
    function settle(){return u.recordSupplierRecovery(id,30000,'accepted','W13-CM-001');}
    var result=settle();
    gs.info(result.error||result.stage);
    if(result.recovered===30000) gs.info('Replay '+settle().recovered);`
};
const [step,target]=process.argv.slice(2);
if(!Object.hasOwn(steps,step)||!/^[a-z0-9-]+$/.test(target||'')) throw Error('Supply step and instance alias');
console.log(`(function(){
  if(gs.getProperty('instance_name')!=='${target}') throw Error('Wrong instance');
  var u=new W13Util();
  function requireCount(table,expected,query){
    var g=new GlideAggregate('u_w13_'+table);
    if(query) g.addEncodedQuery(query);
    g.addAggregate('COUNT');g.query();
    if(!g.next()||Number(g.getAggregate('COUNT'))!==expected) throw Error('Reconcile '+table);
  }
  ${steps[step]}
})();`);
