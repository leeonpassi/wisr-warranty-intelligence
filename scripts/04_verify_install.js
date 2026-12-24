/*
 * WISR - Warranty Intelligence and Supplier Recovery
 * 04_verify_install.js  —  run in Scripts - Background (global scope)
 *
 * Read-only health check. Prints PASS / FAIL for every component of the package,
 * then runs the recovery calculation in PREVIEW mode (nothing is written except
 * a temporary failure pattern, which is removed again).
 */
(function () {
    var res = [], fails = 0;
    function check(label, ok, detail) { res.push((ok ? 'PASS  ' : 'FAIL  ') + label + (detail ? '  (' + detail + ')' : '')); if (!ok) fails++; }
    function count(t, q) { if (!GlideTableDescriptor.isValid(t)) return -1; var g = new GlideAggregate(t); if (q) g.addEncodedQuery(q); g.addAggregate('COUNT'); g.setGroup(false); g.query(); return g.next() ? parseInt(g.getAggregate('COUNT'), 10) : 0; }

    var tables = ['u_wisr_supplier', 'u_wisr_facility', 'u_wisr_batch', 'u_wisr_contract', 'u_wisr_failure_pattern', 'u_wisr_claim', 'u_wisr_recovery', 'u_wisr_supplier_case', 'u_wisr_quality_investigation'];
    tables.forEach(function (t) { check('table ' + t, GlideTableDescriptor.isValid(t)); });

    var si = new GlideRecord('sys_script_include'); check('script include WISRUtil', si.get('api_name', 'global.WISRUtil') && si.active == true);
    check('business rules (6)', count('sys_script', 'nameSTARTSWITHWISR - ^active=true') == 6, count('sys_script', 'nameSTARTSWITHWISR - ^active=true') + ' found');
    check('number prefixes WREC/WSCS/WQI', count('sys_number', 'prefixINWREC,WSCS,WQI') == 3);
    check('property wisr.pattern.threshold', gs.getProperty('wisr.pattern.threshold', '') !== '', gs.getProperty('wisr.pattern.threshold', ''));
    var aia = GlideTableDescriptor.isValid('sn_aia_agent');
    check('AI Agent Studio available', aia);
    if (aia) {
        check('AI agents (7)', count('sn_aia_agent', 'nameSTARTSWITHWISR ') == 7, count('sn_aia_agent', 'nameSTARTSWITHWISR ') + ' found');
        check('AI agent tools (8)', count('sn_aia_tool', 'nameSTARTSWITHWISR ') == 8, count('sn_aia_tool', 'nameSTARTSWITHWISR ') + ' found');
    }
    check('application menu', count('sys_app_application', 'title=Warranty Intelligence') == 1);
    check('reports (10)', count('sys_report', 'titleSTARTSWITHWISR - ') == 10, count('sys_report', 'titleSTARTSWITHWISR - ') + ' found');
    check('group WISR Warranty Managers', count('sys_user_group', 'name=WISR Warranty Managers') == 1, 'created by 02_seed_demo_data.js');
    var mem = count('sys_user_grmember', 'group.name=WISR Warranty Managers');
    check('warranty managers have members', mem > 0, mem + ' members');

    // Demo data
    var claims = count('u_wisr_claim'), rel = count('u_wisr_claim', 'u_failure_code=CP-417');
    var s = new GlideAggregate('u_wisr_claim'); s.addQuery('u_failure_code', 'CP-417'); s.addAggregate('SUM', 'u_total_cost'); s.setGroup(false); s.query();
    var exposure = s.next() ? Math.round(parseFloat(s.getAggregate('SUM', 'u_total_cost')) || 0) : 0;
    check('demo: 1,250 historical claims', claims >= 1250, claims + ' found');
    check('demo: 87 related CP-417 failures', rel >= 87, rel + ' found');
    check('demo: $435,000 exposure', exposure >= 435000, '$' + exposure);
    check('demo: 3 facilities / 2 suppliers / 2 contracts', count('u_wisr_facility') == 3 && count('u_wisr_supplier') == 2 && count('u_wisr_contract') == 2);

    // Engine dry run (only if no pattern exists yet so we don't disturb a demo in progress)
    if (count('u_wisr_failure_pattern') == 0 && rel > 0) {
        try {
            var u = new global.WISRUtil();
            var p = u.detectPattern('HV Battery Coolant Pump', 'CP-417');
            var r = u.calculateRecovery(p.pattern_sys_id);
            check('engine: systemic pattern detected', p.systemic === true, p.claims + ' claims');
            check('engine: proposed recovery', r.total_proposed_recovery > 0, '$' + r.total_proposed_recovery + ' = ' + r.recovery_rate_pct + '% of $' + r.total_exposure);
            // undo the dry run
            var pg = new GlideRecord('u_wisr_failure_pattern'); if (pg.get(p.pattern_sys_id)) pg.deleteRecord();
            var c = new GlideRecord('u_wisr_claim'); c.addNotNullQuery('u_pattern').addOrCondition('u_recovery_eligible', true); c.query();
            while (c.next()) { c.u_pattern = ''; c.u_recovery_eligible = false; c.u_recoverable_amount = ''; c.setWorkflow(false); c.autoSysFields(false); c.update(); }
        } catch (e) { check('engine dry run', false, e.message); }
    } else res.push('SKIP  engine dry run (a failure pattern already exists - run 03_reset_demo.js first)');

    gs.info('\nWISR install verification\n' + res.join('\n') + '\n' + (fails ? fails + ' check(s) FAILED' : 'ALL CHECKS PASSED'));
})();
