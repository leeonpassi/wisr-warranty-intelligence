/*
 * WISR - Warranty Intelligence and Supplier Recovery
 * 99_uninstall.js  —  run in Scripts - Background (global scope)
 *
 * Removes EVERYTHING the package created: data, tables, script include, business rules,
 * AI agents and tools, menu, reports, properties, number prefixes and groups.
 *
 * SAFETY: set CONFIRM = true before running. Deleting tables is irreversible.
 * Tip: switch to the Default update set first so the deletions are not captured
 * in a WISR update set (or capture them in a dedicated "WISR uninstall" set).
 */
(function () {
    var CONFIRM = false;
    if (!CONFIRM) { gs.info('WISR uninstall: CONFIRM is false - nothing done.'); return; }
    var out = [];
    function delQ(t, q) {
        if (!GlideTableDescriptor.isValid(t)) return;
        var g = new GlideRecord(t); g.addEncodedQuery(q); g.query();
        var n = g.getRowCount(); g.setWorkflow(false); g.deleteMultiple(); out.push(t + ' ' + n);
    }

    delQ('sysapproval_approver', 'source_table=u_wisr_recovery');
    if (GlideTableDescriptor.isValid('sn_ex_ai_portal_to_do_activities')) delQ('sn_ex_ai_portal_to_do_activities', 'source_table=u_wisr_recovery');

    // AI agents, their tool links / config, and the tools
    if (GlideTableDescriptor.isValid('sn_aia_agent')) {
        var ag = new GlideRecord('sn_aia_agent'); ag.addQuery('name', 'STARTSWITH', 'WISR '); ag.query(); var ids = [];
        while (ag.next()) ids.push(ag.getUniqueValue());
        if (ids.length) {
            delQ('sn_aia_agent_tool_m2m', 'agentIN' + ids.join(','));
            delQ('sn_aia_agent_config', 'agentIN' + ids.join(','));
            delQ('sn_aia_agent', 'sys_idIN' + ids.join(','));
        }
        delQ('sn_aia_tool', 'nameSTARTSWITHWISR ');
    }

    delQ('sys_script', 'nameSTARTSWITHWISR - ');
    delQ('sys_script_include', 'api_name=global.WISRUtil');
    delQ('sys_report', 'titleSTARTSWITHWISR - ');
    var app = new GlideRecord('sys_app_application');
    if (app.get('title', 'Warranty Intelligence')) { delQ('sys_app_module', 'application=' + app.getUniqueValue()); app.deleteRecord(); out.push('menu'); }
    delQ('sys_properties', 'nameSTARTSWITHwisr.');
    delQ('sys_number', 'categoryINu_wisr_recovery,u_wisr_supplier_case,u_wisr_quality_investigation');
    delQ('sys_number_counter', 'tableINu_wisr_recovery,u_wisr_supplier_case,u_wisr_quality_investigation');
    delQ('sys_user_grmember', 'group.nameSTARTSWITHWISR ');
    delQ('sys_user_group', 'nameSTARTSWITHWISR ');

    // Tables: children first (task extensions), then the rest
    var order = ['u_wisr_supplier_case', 'u_wisr_recovery', 'u_wisr_quality_investigation', 'u_wisr_claim', 'u_wisr_failure_pattern', 'u_wisr_contract', 'u_wisr_batch', 'u_wisr_facility', 'u_wisr_supplier'];
    order.forEach(function (t) {
        if (!GlideTableDescriptor.isValid(t)) return;
        var g = new GlideRecord(t); g.query(); g.setWorkflow(false); g.deleteMultiple();
        try { var tu = new GlideTableDeleter(t); tu.deleteTable(); out.push('dropped ' + t); }
        catch (e) { out.push('could not drop ' + t + ': ' + e + ' - delete it from System Definition > Tables'); }
    });
    gs.info('WISR uninstall: ' + out.join(' | '));
})();
