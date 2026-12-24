/*
 * Business Rule: WISR - Calculate claim total
 * Table: u_wisr_claim | When: before | Insert: true | Update: true | Order: 100
 * Condition: 
 * Totals parts + labor and numbers new dealer claims.
 */
(function executeRule(current, previous) {
  var p = parseFloat(current.u_parts_cost) || 0, l = parseFloat(current.u_labor_cost) || 0;
  current.u_total_cost = Math.round((p + l) * 100) / 100;
  if (current.u_number.nil()) { var y = new GlideDateTime().getYearLocalTime(); var last = new GlideRecord('u_wisr_claim'); last.addQuery('u_number', 'STARTSWITH', 'WC-'); last.orderByDesc('u_number'); last.setLimit(1); last.query(); var n = 1; if (last.next()) { var parts = String(last.u_number).split('-'); n = (parseInt(parts[parts.length - 1], 10) || 0) + 1; } current.u_number = 'WC-' + y + '-' + ('00000' + n).slice(-5); }
  if (current.u_state.nil()) current.u_state = 'submitted';
})(current, previous);