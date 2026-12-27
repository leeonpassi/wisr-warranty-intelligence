// Small in-memory subset for trusted WISR scripts. Unsupported operations fail loudly.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const refs = {u_contract:'u_wisr_contract',u_supplier:'u_wisr_supplier',u_batch:'u_wisr_batch',u_facility:'u_wisr_facility'};

function fixture() {
  const db = {};
  const table = name => db[name] ??= [];
  let sequence = 0;
  const messages = [];
  class Record {
    constructor(name) {
      this.rows = table(name);
      this.filters = [];
      this.row = {};
      return new Proxy(this, {
        set(t,k,v) {
          if (k.startsWith('u_') || ['group','user','name','type','value','state','active','description','approval','sysapproval','approver','source_table','document_id','comments','work_notes'].includes(k))
            t.row[k] = v;
          else t[k] = v;
          return true;
        },
        get(t,k) {
          if (k in t) return t[k];
          const v = t.row[k];
          if (refs[k] && v) return table(refs[k]).find(r=>r.sys_id===v);
          return v;
        }
      });
    }
    initialize() { this.row = {}; }
    isNewRecord() { return !this.row.sys_id; }
    getUniqueValue() { return this.row.sys_id; }
    setWorkflow(enabled) { if (enabled !== false) throw Error('No workflow emulator'); }
    getValue(k) { return this.row[k] == null ? null : String(this.row[k]); }
    setValue(k,v) { this.row[k] = v; }
    insert() {
      this.row.sys_id = 'id'+(++sequence);
      this.rows.push({...this.row});
      return this.row.sys_id;
    }
    update() {
      const pos = this.rows.findIndex(r=>r.sys_id===this.row.sys_id);
      if (pos < 0) throw Error('Missing update target');
      this.rows[pos] = {...this.row};
      return this.row.sys_id;
    }
    get(k,v) {
      if (arguments.length===1) return this.get('sys_id',k);
      const r = this.rows.find(r=>String(r[k])===String(v));
      this.row = {...r};
      return Boolean(r);
    }
    addQuery(k,op,v) {
      if (arguments.length===2) return this.addQuery(k,'=',op);
      if (op==='=') this.filters.push(r=>String(r[k])===String(v));
      else if (op==='STARTSWITH') this.filters.push(r=>String(r[k]).startsWith(v));
      else if (op==='IN') {
        const values = new Set(v.split(','));
        this.filters.push(r=>values.has(r[k]));
      } else throw Error('Unsupported operator '+op);
    }
    addNullQuery(k) { this.filters.push(r=>r[k]==null); }
    orderBy(k) { this.sortKey=k; }
    query() {
      this.matches=this.rows.filter(r=>this.filters.every(f=>f(r)));
      if (this.sortKey) this.matches.sort((a,b)=>a[this.sortKey].localeCompare(b[this.sortKey]));
      this.index=0;
    }
    next() {
      const r=this.matches[this.index++];
      this.row={...r};
      return Boolean(r);
    }
  }
  class Aggregate extends Record {
    addAggregate(op) { if (!['COUNT','SUM'].includes(op)) throw Error(op); }
    setGroup(value) { if (value!==false) throw Error('Grouping unsupported'); }
    next() { return this.index++===0; }
    getAggregate(op,k) {
      if (op==='COUNT') return String(this.matches.length);
      if (op==='SUM') return String(this.matches.reduce((s,r)=>s+Number(r[k]),0));
      throw Error(op);
    }
  }
  class Clock {
    getValue() { return '2026-12-27 12:00:00'; }
    getDate() { return {getByFormat:()=> '20261227'}; }
  }
  const session = new Map();
  const env = {
    GlideDigest:class {getSHA256Hex(value){return require('node:crypto').createHash('sha256').update(value).digest('hex');}},
    GlideRecord:Record, GlideAggregate:Aggregate, GlideDateTime:Clock,
    gs:{generateGUID:()=>require('node:crypto').randomUUID(),
      getSession:()=>({putClientData:(k,v)=>session.set(k,v),getClientData:k=>session.get(k)}),
      getUser:()=>({isMemberOf:()=>false}),getUserID:()=> 'fixture',getUserName:()=> 'fixture',warn:m=>messages.push(m),info:m=>messages.push(m),getProperty:(_,fallback)=>fallback},
    Class:{create:()=>function(){}}
  };
  const run = (file,extra={})=>vm.runInNewContext(read(file),{...env,...extra},{filename:file,timeout:5000});
  const util = vm.runInNewContext(read('src/script-includes/WISRUtil.js')+'\nnew WISRUtil()',env);
  const seed = ()=>run('scripts/02_seed_demo_data.js');
  seed();
  return {session,table,db,Record,util,seed,run,messages};
}
module.exports={fixture,read};
