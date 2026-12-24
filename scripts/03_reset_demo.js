/*
 * WISR - Warranty Intelligence and Supplier Recovery
 * 03_reset_demo.js  —  run in Scripts - Background (global scope) between demo runs
 *
 * Returns the instance to the "before the demo" state:
 *   - deletes failure patterns, recovery requests, supplier cases, quality investigations
 *     and the WISR approval records
 *   - deletes claims created AFTER the demo seed (i.e. the live claims you entered in the demo)
 *   - clears pattern links / recovery flags on the seeded historical claims
 *   - resets WREC / WSCS / WQI numbering back to 0001001
 *
 * It NEVER deletes the seeded historical claims (1,250 claims / 87 CP-417 / $435,000).
 */
(function () {
    var out = [];

    var a = new GlideRecord('sysapproval_approver');
    a.addQuery('source_table', 'u_wisr_recovery'); a.query();
    out.push('approvals ' + a.getRowCount()); a.deleteMultiple();

    // Approval to-do cards created by the AI portal (only exists on some instances)
    if (GlideTableDescriptor.isValid('sn_ex_ai_portal_to_do_activities')) {
        var td = new GlideRecord('sn_ex_ai_portal_to_do_activities');
        td.addQuery('source_table', 'u_wisr_recovery'); td.query(); td.deleteMultiple();
    }

    ['u_wisr_supplier_case', 'u_wisr_recovery', 'u_wisr_quality_investigation', 'u_wisr_failure_pattern'].forEach(function (t) {
        var g = new GlideRecord(t); g.query(); out.push(t + ' ' + g.getRowCount());
        g.setWorkflow(false); g.deleteMultiple();
    });

    // Live demo claims = created after the seed
    var seededOn = gs.getProperty('wisr.demo.seeded_on', '');
    if (seededOn) {
        var live = new GlideRecord('u_wisr_claim');
        live.addQuery('sys_created_on', '>', seededOn); live.query();
        out.push('live demo claims deleted ' + live.getRowCount());
        live.setWorkflow(false); live.deleteMultiple();
    } else {
        out.push('property wisr.demo.seeded_on not set - live claims NOT deleted (delete them manually from Warranty Claims)');
    }

    // Clear analysis results on historical claims (never delete them)
    var u = new GlideRecord('u_wisr_claim');
    u.addNotNullQuery('u_pattern').addOrCondition('u_recovery_eligible', true);
    u.query(); var k = 0;
    while (u.next()) {
        u.u_pattern = ''; u.u_recovery_eligible = false; u.u_recoverable_amount = '';
        u.setWorkflow(false); u.autoSysFields(false); u.update(); k++;
    }
    out.push('historical claims cleared ' + k);

    var tables = 'u_wisr_recovery,u_wisr_supplier_case,u_wisr_quality_investigation';
    var nc = new GlideRecord('sys_number_counter'); nc.addQuery('table', 'IN', tables); nc.query();
    while (nc.next()) { nc.number = 1000; nc.update(); }

    var ga = new GlideAggregate('u_wisr_claim'); ga.addAggregate('COUNT'); ga.setGroup(false); ga.query(); ga.next();
    var gb = new GlideAggregate('u_wisr_claim'); gb.addQuery('u_failure_code', 'CP-417');
    gb.addAggregate('COUNT'); gb.addAggregate('SUM', 'u_total_cost'); gb.setGroup(false); gb.query(); gb.next();
    out.push('claims ' + ga.getAggregate('COUNT') + ' | CP-417 ' + gb.getAggregate('COUNT') + ' / $' + gb.getAggregate('SUM', 'u_total_cost'));
    gs.info('WISR reset: ' + out.join(' | '));
})();
