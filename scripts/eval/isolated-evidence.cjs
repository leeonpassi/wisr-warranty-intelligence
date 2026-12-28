// Generate a read-only server check from validated synthetic Now Assist panel output.
const {score,inputs}=require('./now-assist.cjs');
const rows=JSON.parse(require('node:fs').readFileSync(process.argv[2],'utf8'));
const expected=score(rows);
const cases=rows.map(({id,status,index})=>{
  const {row}=inputs[id-1];
  return [row.note,{status,index},row.category,row.span];
});
console.log(`(function(){
  var u=new W13Util(), confirmed=0, correct=0, positives=0, negated=0;
  ${JSON.stringify(cases)}.forEach(function(test){
    var shown=u._evidence(test[0],test[1]);
    if(test[2]==='confirmed') confirmed++;
    if(!shown.code) return;
    positives++;
    if(test[2]==='negated') negated++;
    if(test[2]==='confirmed' && shown.quote.replace(/\\.$/,'')===test[3]) correct++;
  });
  gs.info(JSON.stringify({confirmed:confirmed,correct:correct,positives:positives,negated:negated}));
  if(correct!==${expected.correct} || positives!==${expected.positives} ||
     confirmed!==${expected.confirmed} || negated!==${expected.negated}) throw Error('Server mismatch');
})();`);
