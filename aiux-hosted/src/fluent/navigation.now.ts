import { ApplicationMenu, Record } from '@servicenow/sdk/core'

// Navigator entry that opens the WISR AIUX experience.
const wisrAiuxMenu = ApplicationMenu({
    $id: Now.ID['wisr_aiux_menu'],
    title: 'Warranty Intelligence (Hosted)',
    hint: 'Warranty Intelligence and Supplier Recovery - AIUX experience',
    description: 'Opens the Warranty Intelligence AIUX app: command center, demo guide, claim submission, recovery and quality.',
    active: true,
    order: 51,
})

Record({
    $id: Now.ID['wisr_aiux_module_open'],
    table: 'sys_app_module',
    data: {
        title: 'Open Warranty Intelligence',
        application: wisrAiuxMenu,
        link_type: 'DIRECT',
        query: '/aiux/wisr-demo/home',
        window_name: '_blank',
        active: true,
        order: 100,
    },
})

Record({
    $id: Now.ID['wisr_aiux_module_demo'],
    table: 'sys_app_module',
    data: {
        title: 'Demo Guide',
        application: wisrAiuxMenu,
        link_type: 'DIRECT',
        query: '/aiux/wisr-demo/demo',
        window_name: '_blank',
        active: true,
        order: 200,
    },
})
