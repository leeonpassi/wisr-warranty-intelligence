(function(){
  var source=new GlideRecord('sys_ui_list');
  source.addQuery('name','u_wisr_claim');
  source.addNullQuery('user');
  source.addQuery('view.title','Default view');
  source.query();
  if(!source.next() || source.getRowCount()!=1) throw Error('Check original default view');
  var target=new GlideRecord('sys_ui_list');
  if(target.get('name','u_w13_claim')) throw Error('Target view already exists');
  var cols=new GlideRecord('sys_ui_list_element');
  cols.addQuery('list_id',source.getUniqueValue());
  cols.orderBy('position'); cols.query();
  var fields=[], schema=new GlideRecord('u_w13_claim');
  while(cols.next()){
    var name=cols.getValue('element');
    if(!schema.isValidField(name)) throw Error('Invalid field');
    fields.push(name);
  }
  if(fields[0]!=='u_number') throw Error('Unexpected columns');
  target.initialize();target.name='u_w13_claim';target.view=source.getValue('view');
  var id=target.insert();
  if(!id) throw Error('View insert failed');
  fields.forEach(function(field,index){
    var item=new GlideRecord('sys_ui_list_element');
    item.initialize();item.list_id=id;item.element=field;item.position=index;
    if(!item.insert()) throw Error('Reconcile view');
  });
  gs.info(id+' '+fields.length);
})();
