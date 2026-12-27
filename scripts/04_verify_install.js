/*
 * WISR - Warranty Intelligence and Supplier Recovery
 * 04_verify_install.js  —  run in Scripts - Background (global scope)
 *
 * Read-only inventory of the seeded or completed guided scenario.
 * Run engine regression tests offline using tests/phase0.test.cjs.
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
    check('property wisr.pattern.threshold', String(gs.getProperty('wisr.pattern.threshold', '')) === '25', gs.getProperty('wisr.pattern.threshold', ''));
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

    // Never call the mutating calculation engine or repair data during verification.
    if (tables.every(function (t) { return GlideTableDescriptor.isValid(t); })) {
        var claims = count('u_wisr_claim');
        var seeded = claims === 1250;
        check('known claim count', seeded || claims === 1251, claims + ' found');
        check('master data', count('u_wisr_facility') === 3 && count('u_wisr_supplier') === 2 &&
            count('u_wisr_batch') === 6 && count('u_wisr_contract') === 2);
        var cp = new GlideAggregate('u_wisr_claim');
        cp.addQuery('u_failure_code', 'CP-417');
        cp.addAggregate('COUNT'); cp.addAggregate('SUM', 'u_total_cost');
        cp.setGroup(false); cp.query();
        var found = cp.next();
        var related = found ? Number(cp.getAggregate('COUNT')) : 0;
        var cents = found ? Math.round(Number(cp.getAggregate('SUM', 'u_total_cost')) * 100) : 0;
        check('CP-417 count and exposure', related === (seeded ? 87 : 88) &&
            cents === (seeded ? 43500000 : 44000000), related + ' claims / $' + cents / 100);
        check('workflow counts', count('u_wisr_failure_pattern') === (seeded ? 0 : 1) &&
            count('u_wisr_quality_investigation') === (seeded ? 0 : 2) &&
            count('u_wisr_recovery') === (seeded ? 0 : 2) && count('u_wisr_supplier_case') === (seeded ? 0 : 1));
        if (claims === 1251) {
            check('Voltaris proposal', count('u_wisr_recovery',
                'u_supplier.u_code=SUP-VOL^u_recoverable=284000^u_stage=pending_approval') === 1);
            check('Kestrel recovery', count('u_wisr_recovery',
                'u_supplier.u_code=SUP-KTS^u_recoverable=30000^u_recovered=30000^u_stage=recovered') === 1);
        }
    }

    gs.info('\nWISR install verification\n' + res.join('\n') + '\n' + (fails ? fails + ' check(s) FAILED' : 'ALL CHECKS PASSED'));
})();
