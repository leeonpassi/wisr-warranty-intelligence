/*
 * WISR - Warranty Intelligence and Supplier Recovery
 * 02_seed_demo_data.js  —  run in System Definition > Scripts - Background (global scope)
 *
 * Creates the illustrative demo data set:
 *   - 2 suppliers, 3 manufacturing facilities, 6 production batches (with simulated SAP refs)
 *   - 2 supplier quality agreements (contracts)
 *   - 1,250 historical warranty claims, of which 87 are the related EV component failure
 *     (HV Battery Coolant Pump, failure code CP-417) totalling exactly $435,000
 *   - Expected supplier recovery under the contract rules: exactly $310,000
 *
 * All data is fictional. Supplier names, dealers, VINs and SAP references are invented.
 * Deterministic: the same numbers are produced on every instance.
 *
 * Safe to re-run: master data is upserted; claims are only created when the claim table is empty
 * (set FORCE_RELOAD = true to delete ALL WISR claims and reload them).
 */
(function () {
    var FORCE_RELOAD = false;
    var TOTAL_CLAIMS = 1250;   // historical claims
    var RELATED = 87;          // CP-417 related failures
    var log = [];

    function up(t, key, val, data) {
        var g = new GlideRecord(t);
        g.addQuery(key, val); g.query();
        var isNew = !g.next();
        if (isNew) { g.initialize(); g.setValue(key, val); }
        for (var k in data) g.setValue(k, data[k]);
        g.setWorkflow(false);
        return isNew ? g.insert() : (g.update(), g.getUniqueValue());
    }

    /* ---------- Groups ---------- */
    var groups = [
        ['WISR Warranty Managers', 'Approves supplier recovery requests (Head of Warranty).'],
        ['WISR Quality Engineering', 'Supplier quality engineers who run 8D investigations.'],
        ['WISR Supplier Recovery', 'Supplier recovery / finance team that negotiates with suppliers.']
    ];
    groups.forEach(function (g) { up('sys_user_group', 'name', g[0], { description: g[1] }); });
    // Add the user running this script to all three groups so they can approve in the demo
    var me = gs.getUserID();
    groups.forEach(function (gg) {
        var grp = new GlideRecord('sys_user_group'); grp.get('name', gg[0]);
        var m = new GlideRecord('sys_user_grmember');
        m.addQuery('group', grp.getUniqueValue()); m.addQuery('user', me); m.query();
        if (!m.next()) { m.initialize(); m.group = grp.getUniqueValue(); m.user = me; m.insert(); }
    });
    log.push('groups ok (current user added)');

    /* ---------- Master data ---------- */
    var sV = up('u_wisr_supplier', 'u_code', 'SUP-VOL', { u_name: 'Voltaris Components GmbH', u_sap_vendor: 'V-400172', u_country: 'Germany', u_contact_email: 'warranty.recovery@voltaris.example' });
    var sK = up('u_wisr_supplier', 'u_code', 'SUP-KTS', { u_name: 'Kestrel Thermal Systems Inc.', u_sap_vendor: 'V-400389', u_country: 'United States', u_contact_email: 'supplierclaims@kestrelthermal.example' });
    var f1 = up('u_wisr_facility', 'u_code', 'NF1', { u_name: 'Northfield EV Assembly', u_location: 'Northfield, Michigan, USA' });
    var f2 = up('u_wisr_facility', 'u_code', 'RP2', { u_name: 'Riverside Powertrain Plant', u_location: 'Riverside, Ohio, USA' });
    var f3 = up('u_wisr_facility', 'u_code', 'LB3', { u_name: 'Lakeshore Battery Systems', u_location: 'Lakeshore, Ontario, Canada' });
    var C = 'HV Battery Coolant Pump';
    function batch(n, pn, s, f, d, q, erp, pre) {
        return up('u_wisr_batch', 'u_batch_number', n, { u_component: C, u_part_number: pn, u_supplier: s, u_facility: f, u_production_date: d, u_quantity: q, u_erp_reference: erp, u_serial_from: pre + '-000001', u_serial_to: pre + '-' + ('000000' + q).slice(-6) });
    }
    var bA = batch('VB-2408-A', 'CP-88410-V', sV, f1, '2024-08-12', 4800, 'SAP-PO-4500918832 / GR 5000441201', 'VB2408A');
    var bB = batch('VB-2409-B', 'CP-88410-V', sV, f2, '2024-09-16', 4200, 'SAP-PO-4500921107 / GR 5000447755', 'VB2409B');
    var bC = batch('VB-2303-C', 'CP-88410-V', sV, f1, '2023-03-06', 3600, 'SAP-PO-4500799410 / GR 5000312088', 'VB2303C');
    var bK = batch('KT-2410-07', 'CP-88410-K', sK, f3, '2024-10-21', 3000, 'SAP-PO-4500925560 / GR 5000452913', 'KT241007');
    batch('VB-2406-N', 'CP-88410-V', sV, f2, '2024-06-03', 5000, 'SAP-PO-4500911004 / GR 5000430017', 'VB2406N');
    batch('KT-2407-N', 'CP-88410-K', sK, f3, '2024-07-08', 3500, 'SAP-PO-4500914420 / GR 5000436650', 'KT2407N');
    up('u_wisr_contract', 'u_number', 'VOL-SQA-2023-014', { u_supplier: sV, u_component: C, u_coverage_months: 36, u_recovery_rate: 80, u_recovery_cap: 1500000, u_notice_days: 90, u_covered_failure_codes: 'CP-417,CP-418', u_effective_date: '2023-01-01', u_active: true,
        u_obligations: 'Supplier Quality Agreement VOL-SQA-2023-014, section 9 (Warranty Cost Recovery): Supplier reimburses 80% of the OEM field warranty cost (parts + labor at the agreed labor rate) for failures attributable to supplier design or manufacturing defects (failure codes CP-417 impeller seizure, CP-418 shaft seal leak), for parts within 36 months of production date. Claims must be notified within 90 days of the OEM confirming a systemic issue. Annual recovery cap USD 1,500,000. Supplier must open an 8D within 10 business days and provide containment within 48 hours.' });
    up('u_wisr_contract', 'u_number', 'KTS-SQA-2024-006', { u_supplier: sK, u_component: C, u_coverage_months: 30, u_recovery_rate: 60, u_recovery_cap: 500000, u_notice_days: 60, u_covered_failure_codes: 'CP-417', u_effective_date: '2024-01-01', u_active: true,
        u_obligations: 'Supplier Quality Agreement KTS-SQA-2024-006, clause 12.3: Supplier reimburses 60% of OEM warranty cost for confirmed supplier-caused failures (failure code CP-417), for parts within 30 months of production date. Notification within 60 days. Annual cap USD 500,000. Supplier to deliver 8D report within 15 business days.' });
    log.push('suppliers, facilities, batches, contracts ok');

    /* ---------- Claims ---------- */
    var existing = new GlideAggregate('u_wisr_claim'); existing.addAggregate('COUNT'); existing.setGroup(false); existing.query();
    var have = existing.next() ? parseInt(existing.getAggregate('COUNT'), 10) : 0;
    if (have > 0 && !FORCE_RELOAD) {
        log.push('claims already present (' + have + ') - skipped. Set FORCE_RELOAD = true to reload.');
        gs.info('WISR seed: ' + log.join(' | '));
        return;
    }
    if (have > 0) { var del = new GlideRecord('u_wisr_claim'); del.setWorkflow(false); del.deleteMultiple(); log.push('deleted ' + have + ' claims'); }

    var seed = 417;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    function pick(a) { return a[Math.floor(rnd() * a.length)]; }
    function pad(n, w) { return ('0000000' + n).slice(-w); }
    function vin() { var c = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789', s = '1FV'; for (var i = 0; i < 14; i++) s += c.charAt(Math.floor(rnd() * c.length)); return s; }
    function dt(y1, m1, y2, m2) { var a = new Date(y1, m1 - 1, 1).getTime(), b = new Date(y2, m2, 0).getTime(); var d = new Date(a + rnd() * (b - a)); return d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2); }
    function amounts(n, total) { var r = [], s = 0, i; for (i = 0; i < n; i++) { var v = 0.8 + rnd() * 0.45; r.push(v); s += v; } var out = [], acc = 0; for (i = 0; i < n - 1; i++) { var a = Math.round(r[i] / s * total * 100) / 100; out.push(a); acc += a; } out.push(Math.round((total - acc) * 100) / 100); return out; }
    var dealers = ['Metro EV Motors - Detroit', 'Lakeside Auto Group - Chicago', 'Summit Electric Cars - Denver', 'Bayview Motors - San Francisco', 'Harbor City EV - Seattle', 'Sunbelt Auto - Phoenix', 'Capitol Motors - Washington DC', 'Gulf Coast EV - Houston', 'Pinewood Motors - Atlanta', 'Northstar Auto - Minneapolis', 'Riverbend EV - Columbus', 'Maple Leaf Motors - Toronto'];
    var SEED_NOTE = 'Seeded demo history (WISR)';

    // 87 related failures: 40 + 26 + 7 (Voltaris) + 14 (Kestrel)
    var related = [
        { b: bA, s: sV, f: f1, pre: 'VB2408A', pn: 'CP-88410-V', n: 40, y1: 2025, m1: 3, y2: 2026, m2: 11 },
        { b: bB, s: sV, f: f2, pre: 'VB2409B', pn: 'CP-88410-V', n: 26, y1: 2025, m1: 4, y2: 2026, m2: 11 },
        { b: bC, s: sV, f: f1, pre: 'VB2303C', pn: 'CP-88410-V', n: 7, y1: 2026, m1: 4, y2: 2026, m2: 10 },  // outside 36-month coverage
        { b: bK, s: sK, f: f3, pre: 'KT241007', pn: 'CP-88410-K', n: 14, y1: 2025, m1: 6, y2: 2026, m2: 11 }
    ];
    // Voltaris covered $350,000 x 80% = $280,000 ; Voltaris out-of-coverage $35,000 ; Kestrel $50,000 x 60% = $30,000
    var am = amounts(66, 350000).concat(amounts(7, 35000)).concat(amounts(14, 50000));
    var descr = ['Customer reports HV battery over-temperature warning and reduced propulsion power. Coolant pump not running; impeller seized.',
        'Vehicle entered limp mode during DC fast charge. Diagnostic DTC P0C73 - coolant pump motor stalled. Impeller seized on inspection.',
        'Battery thermal warning on highway. Pump draws over-current, no coolant flow. Impeller bearing seized.',
        'Intermittent charging interruptions, DTC P0C73 / P0A7E. Coolant pump seized, debris found in impeller housing.'];
    var idx = 0, made = 0;
    related.forEach(function (G) {
        for (var i = 0; i < G.n; i++) {
            var tot = am[idx++], lab = Math.round(tot * 0.32 * 100) / 100;
            var c = new GlideRecord('u_wisr_claim'); c.initialize();
            c.u_number = 'TMP-R' + pad(idx, 4); c.u_dealer = pick(dealers); c.u_vin = vin();
            c.u_component = C; c.u_part_number = G.pn; c.u_serial_number = G.pre + '-' + pad(1 + Math.floor(rnd() * 3000), 6);
            c.u_batch = G.b; c.u_supplier = G.s; c.u_facility = G.f; c.u_failure_code = 'CP-417';
            c.u_failure_description = pick(descr);
            c.u_repair_description = 'Replaced HV battery coolant pump assembly ' + G.pn + ', bled coolant circuit, cleared DTCs, verified battery thermal management under load.';
            c.u_mileage = 8000 + Math.floor(rnd() * 52000); c.u_repair_date = dt(G.y1, G.m1, G.y2, G.m2);
            c.u_labor_cost = lab; c.u_parts_cost = Math.round((tot - lab) * 100) / 100; c.u_total_cost = tot;
            c.u_state = 'paid'; c.u_complete = true; c.u_validation_notes = SEED_NOTE;
            c.u_investigation_hours = Math.round((20 + rnd() * 26) * 10) / 10;
            c.setWorkflow(false); c.insert(); made++;
        }
    });

    // Background (unrelated) claims
    var comps = [['Infotainment Head Unit', 'IH-20114', 'IH-101', 'Screen freezes / reboots during navigation.', 'Reflashed software; replaced head unit.', 350, 1400],
        ['Charge Port Door Actuator', 'CD-55102', 'CD-210', 'Charge port door does not open.', 'Replaced charge door actuator.', 180, 520],
        ['12V Auxiliary Battery', 'AB-10020', 'AB-305', 'Vehicle will not wake; 12V battery depleted.', 'Replaced 12V battery, updated BMS software.', 220, 480],
        ['Window Regulator', 'WR-33018', 'WR-118', 'Driver window drops into door.', 'Replaced window regulator.', 260, 640],
        ['Onboard Charger', 'OB-77810', 'OB-512', 'AC charging fails, DTC P0D1A.', 'Replaced onboard charger module.', 1600, 3900],
        ['Brake Booster Sensor', 'BB-44120', 'BB-221', 'Brake pedal feel warning.', 'Replaced brake booster sensor, recalibrated.', 300, 900],
        ['Seat Heater Element', 'SH-12005', 'SH-077', 'Driver seat heater inoperative.', 'Replaced seat heater mat.', 240, 700],
        ['HV Battery Coolant Pump', 'CP-88410-V', 'CP-430', 'Coolant pump connector corroded / pin pushed out (dealer workmanship on prior repair).', 'Repaired harness connector, no pump replacement.', 150, 420],
        ['Drive Unit Mount', 'DM-60231', 'DM-140', 'Clunk on acceleration.', 'Replaced drive unit mount bushings.', 420, 1100],
        ['Camera Module', 'CM-90012', 'CM-610', 'Rear camera image black.', 'Replaced rear camera module.', 380, 980]];
    var states = ['paid', 'paid', 'paid', 'paid', 'approved', 'validated', 'rejected'];
    var start = new Date(2024, 0, 1).getTime(), end = new Date(2026, 10, 30).getTime();
    for (var j = 0; j < TOTAL_CLAIMS - RELATED; j++) {
        var k = pick(comps);
        var tot2 = Math.round((k[5] + rnd() * (k[6] - k[5])) * 100) / 100, lab2 = Math.round(tot2 * (0.25 + rnd() * 0.2) * 100) / 100;
        var b = new GlideRecord('u_wisr_claim'); b.initialize();
        b.u_number = 'TMP-B' + pad(j, 5); b.u_dealer = pick(dealers); b.u_vin = vin();
        b.u_component = k[0]; b.u_part_number = k[1]; b.u_serial_number = k[1].substring(0, 2) + '-' + pad(Math.floor(rnd() * 999999), 6);
        b.u_failure_code = k[2]; b.u_failure_description = k[3]; b.u_repair_description = k[4];
        b.u_mileage = 2000 + Math.floor(rnd() * 70000);
        var d = new Date(start + rnd() * (end - start));
        b.u_repair_date = d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2);
        b.u_labor_cost = lab2; b.u_parts_cost = Math.round((tot2 - lab2) * 100) / 100; b.u_total_cost = tot2;
        b.u_state = pick(states); b.u_complete = true; b.u_validation_notes = SEED_NOTE;
        b.u_investigation_hours = Math.round((1.5 + rnd() * 6) * 10) / 10;
        b.setWorkflow(false); b.insert(); made++;
    }

    // Renumber chronologically: WC-<year>-00001 ...
    var all = new GlideRecord('u_wisr_claim'); all.orderBy('u_repair_date'); all.query(); var n = 0;
    while (all.next()) { n++; var y = String(all.u_repair_date).substring(0, 4) || '2025'; all.u_number = 'WC-' + y + '-' + pad(n, 5); all.setWorkflow(false); all.update(); }

    // Remember when the seed ran so 03_reset_demo.js can remove live demo claims only
    var p = new GlideRecord('sys_properties');
    if (!p.get('name', 'wisr.demo.seeded_on')) { p.initialize(); p.name = 'wisr.demo.seeded_on'; p.type = 'string'; p.description = 'WISR: timestamp of the demo data seed (used by the demo reset script).'; }
    p.value = new GlideDateTime().getValue(); p.setWorkflow(false); p.isNewRecord() ? p.insert() : p.update();

    var chk = new GlideAggregate('u_wisr_claim'); chk.addQuery('u_failure_code', 'CP-417'); chk.addAggregate('COUNT'); chk.addAggregate('SUM', 'u_total_cost'); chk.setGroup(false); chk.query(); chk.next();
    log.push('claims created ' + made + ' (renumbered ' + n + '); CP-417 = ' + chk.getAggregate('COUNT') + ' claims / $' + chk.getAggregate('SUM', 'u_total_cost'));
    gs.info('WISR seed: ' + log.join(' | '));
})();
