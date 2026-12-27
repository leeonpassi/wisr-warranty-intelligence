// Local, synthetic integration simulator. All amounts are integer USD cents.
const {DatabaseSync}=require('node:sqlite');
function requireFact(condition,message) {
  if (!condition) throw new Error(message);
}
function money(n) {
  requireFact(Number.isSafeInteger(n) && n>0,'Invalid cents');
}
class RecoveryLab {
  constructor(file=':memory:',remote=':memory:') {
    this.db=new DatabaseSync(file);
    this.erp=new DatabaseSync(remote);
    this.db.exec(`
      PRAGMA busy_timeout=3000;
      CREATE TABLE IF NOT EXISTS revision(
        id TEXT PRIMARY KEY, bucket TEXT, cents INTEGER, cap INTEGER,
        author TEXT, manager TEXT, prior TEXT UNIQUE, state TEXT);
      CREATE TABLE IF NOT EXISTS delivery(
        id TEXT PRIMARY KEY, state TEXT, attempts INTEGER, lease INTEGER);
      CREATE TABLE IF NOT EXISTS entry(
        memo TEXT PRIMARY KEY, id TEXT, cents INTEGER, original TEXT,
        actor TEXT, reviewer TEXT);
      CREATE TABLE IF NOT EXISTS audit(
        seq INTEGER PRIMARY KEY,id TEXT,action TEXT,actor TEXT);
    `);
    this.erp.exec('CREATE TABLE IF NOT EXISTS receipt(id TEXT PRIMARY KEY,cents INTEGER)');
  }
  close(){this.db.close(); this.erp.close();}
  tx(work){
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result=work();
      this.db.exec('COMMIT');
      return result;
    } catch(err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }
  audit(id,action,actor){
    this.db.prepare('INSERT INTO audit(id,action,actor) VALUES(?,?,?)').run(id,action,actor);
  }
  revision(id){return this.db.prepare('SELECT * FROM revision WHERE id=?').get(id);}
  reserve({id,bucket,cents,cap,author,manager,prior=null}){
    return this.tx(()=>{
      money(cents); money(cap);
      requireFact(id && bucket && author && manager && author!==manager,'Independent manager required');
      if (prior){
        const old=this.revision(prior);
        requireFact(old?.bucket===bucket && old.state==='approved','Invalid amendment');
      }
      const held=this.db.prepare("SELECT sum(cents) used,min(cap) cap FROM revision WHERE bucket=? AND state!='rejected'").get(bucket);
      requireFact((held.cap==null || held.cap===cap) && cents<=cap-(held.used||0),'Cap conflict');
      this.db.prepare("INSERT INTO revision VALUES(?,?,?,?,?,?,?,'pending')").run(id,bucket,cents,cap,author,manager,prior);
      this.audit(id,'reserved',author);
    });
  }
  decide(id,actor,accept){
    this.tx(()=>{
      const r=this.revision(id);
      requireFact(typeof accept==='boolean' && r?.state==='pending' && r.manager===actor,'Invalid decision');
      const state=accept?'approved':'rejected';
      this.db.prepare('UPDATE revision SET state=? WHERE id=?').run(state,id);
      if(accept) this.db.prepare("INSERT INTO delivery VALUES(?,'ready',0,0)").run(id);
      this.audit(id,state,actor);
    });
  }
  deliver(id,now,fault=''){
    const lease=this.tx(()=>{
      const d=this.db.prepare('SELECT * FROM delivery WHERE id=?').get(id);
      requireFact(d && Number.isSafeInteger(now),'Missing approved intent');
      if(d.state==='sent') return null;
      requireFact(d.state!=='hold' && d.lease<=now,'Leased or held');
      this.db.prepare("UPDATE delivery SET state='leased', attempts=attempts+1, lease=? WHERE id=?").run(now+60,id);
      return d.attempts+1;
    });
    if(!lease) return 'sent';
    if(fault==='crash') throw Error('Worker stopped');
    const {cents}=this.revision(id);
    // Separate connection models a remote commit that survives local failure.
    const lookup=()=>this.erp.prepare('SELECT * FROM receipt WHERE id=?').get(id);
    if(!lookup() && fault!=='unavailable'){
      this.erp.prepare('INSERT OR IGNORE INTO receipt VALUES(?,?)').run(id,cents);
      if(fault==='lost') throw Error('Reply lost');
    }
    const remote=lookup();
    const state=remote ? (remote.cents===cents?'sent':'hold') : lease>=4?'hold':'retry';
    return this.tx(()=>{
      const retry=state==='retry'?now+[60,300,1800][lease-1]:0;
      const written=this.db.prepare('UPDATE delivery SET state=?,lease=? WHERE id=? AND attempts=?').run(state,retry,id,lease);
      requireFact(written.changes===1,'Superseded lease');
      this.audit(id,state,'worker');
      return state;
    });
  }
  balance(id){
    const r=this.revision(id);
    const paid=this.db.prepare('SELECT sum(cents) paid FROM entry WHERE id=?').get(id).paid||0;
    return {paid,open:r.cents-paid};
  }
  post({memo,id,cents,actor,reviewer=null,original=null,currency='USD'}){
    return this.tx(()=>{
      money(cents);
      requireFact(memo && actor && currency==='USD' && original!=='','Invalid memo');
      const sent=this.db.prepare("SELECT 1 FROM delivery WHERE id=? AND state='sent'").get(id);
      requireFact(sent,'Unmatched receipt');
      const old=this.db.prepare('SELECT * FROM entry WHERE memo=?').get(memo);
      const delta=original?-cents:cents;
      if(old){
        requireFact(old.id===id && old.cents===delta && old.original===original && old.actor===actor && old.reviewer===reviewer,'Conflicting memo');
        return this.balance(id);
      }
      if(original){
        requireFact(reviewer && reviewer!==actor,'Second reviewer required');
        const source=this.db.prepare('SELECT * FROM entry WHERE memo=? AND id=?').get(original,id);
        const reversed=this.db.prepare('SELECT sum(cents) total FROM entry WHERE original=?').get(original).total||0;
        requireFact(source && source.cents+reversed>=cents,'Invalid reversal');
      } else requireFact(this.balance(id).open>=cents,'Overpayment');
      this.db.prepare('INSERT INTO entry VALUES(?,?,?,?,?,?)').run(memo,id,delta,original,actor,reviewer);
      this.audit(id,original?'reversal':'payment',actor);
      return this.balance(id);
    });
  }
  reconcile(){
    const issues=[];
    for(const row of this.db.prepare('SELECT * FROM delivery').all()){
      const r=this.erp.prepare('SELECT * FROM receipt WHERE id=?').get(row.id);
      if(row.state!=='sent' || r?.cents!==this.revision(row.id).cents) issues.push(row.id);
    }
    for(const row of this.erp.prepare('SELECT id FROM receipt').all())
      if(this.revision(row.id)?.state!=='approved') issues.push(row.id);
    return issues;
  }
}
module.exports={RecoveryLab};
