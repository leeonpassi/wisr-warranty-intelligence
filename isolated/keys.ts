import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    'aiux-acl|experience:w13-demo|read|w13-demo-authenticated': {
                        table: 'sys_security_acl'
                        id: '43807b0e337f4ea4a3e60b419edc3cde'
                    }
                    'aiux-acl|x-jdemo-w13-w13-demo-claim-submit|read|wisr-widget-auth': {
                        table: 'sys_security_acl'
                        id: '6aedc9f35fe5415185d7bcdec532bd41'
                    }
                    'aiux-acl|x-jdemo-w13-w13-demo-command-center-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: 'c69342b41ece423bad63953f536b2df7'
                    }
                    'aiux-acl|x-jdemo-w13-w13-demo-command-center|read|wisr-widget-auth': {
                        table: 'sys_security_acl'
                        id: '472058ef148e4becb705668737eeddb4'
                    }
                    'aiux-acl|x-jdemo-w13-w13-demo-demo-guide-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: 'bf1a0f6227c84f52984b9f8f9b9646ae'
                    }
                    'aiux-acl|x-jdemo-w13-w13-demo-demo-guide|read|wisr-widget-auth': {
                        table: 'sys_security_acl'
                        id: '6131dcf2e5d047ef87f5535ebf8ff25e'
                    }
                    'aiux-acl|x-jdemo-w13-w13-demo-failure-patterns-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: '8f0f7580db1649929667ad8804ad8131'
                    }
                    'aiux-acl|x-jdemo-w13-w13-demo-patterns|read|wisr-widget-auth': {
                        table: 'sys_security_acl'
                        id: '4486e288bb6a4398b3133cb20cc558e9'
                    }
                    'aiux-acl|x-jdemo-w13-w13-demo-quality-investigations-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: 'e45757297c464bacab2caf7255e93dbb'
                    }
                    'aiux-acl|x-jdemo-w13-w13-demo-recovery|read|wisr-widget-auth': {
                        table: 'sys_security_acl'
                        id: '363e84976e554e38a2801839a7af1fff'
                    }
                    'aiux-acl|x-jdemo-w13-w13-demo-submit-claim-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: 'cf604525e3c34ac99a71079622561410'
                    }
                    'aiux-acl|x-jdemo-w13-w13-demo-supplier-recovery-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: '33e6680062c9455f841d729476e4a3f4'
                    }
                    'aiux-acl|x-jdemo-w13-w13-demo-warranty-claims-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: '9c635d7d1f57456a98383c5e3244814d'
                    }
                    'aiux-dependency|claim.js': {
                        table: 'sys_aix_dependency'
                        id: 'b6cdb819b7f19b266cf7c861e7a433dd'
                    }
                    'aiux-dependency|format.js': {
                        table: 'sys_aix_dependency'
                        id: '3e39ffbc766f302df919a6812736b554'
                    }
                    'aiux-dependency|page-header.js': {
                        table: 'sys_aix_dependency'
                        id: '8d4ae1382bfd2fff6b212789b1d55812'
                    }
                    'aiux-experience-page-rel|x-jdemo-w13-w13-demo-command-center-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: 'b504ef931c399bd588003b4e875a80c1'
                    }
                    'aiux-experience-page-rel|x-jdemo-w13-w13-demo-demo-guide-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: 'd2b2abbe3cbb41a4fc20e6de769c74cf'
                    }
                    'aiux-experience-page-rel|x-jdemo-w13-w13-demo-failure-patterns-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: 'e7ac53c730adafd75f220d61daafc930'
                    }
                    'aiux-experience-page-rel|x-jdemo-w13-w13-demo-quality-investigations-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: 'b0ec6f1b8d3e706b9d0d61f472fcdb43'
                    }
                    'aiux-experience-page-rel|x-jdemo-w13-w13-demo-submit-claim-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: 'e81a3918e5cb41613f692b6f9d6065be'
                    }
                    'aiux-experience-page-rel|x-jdemo-w13-w13-demo-supplier-recovery-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: 'af7767ae5ccca5bd233cb43ab3201098'
                    }
                    'aiux-experience-page-rel|x-jdemo-w13-w13-demo-warranty-claims-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: '5066c5365ba322abdb3fbd0cd42496af'
                    }
                    'aiux-experience-prop|appHeadCss': {
                        table: 'sys_aix_experience_properties'
                        id: 'ca06262b6851f26d465a2be9c06db37a'
                    }
                    'aiux-experience-prop|appPlatform': {
                        table: 'sys_aix_experience_properties'
                        id: '6994a5013b246facb27eed0d3ae4aeab'
                    }
                    'aiux-experience-prop|appTailwindCss': {
                        table: 'sys_aix_experience_properties'
                        id: 'da7c4a7ba65f704ec70c64e5049da254'
                    }
                    'aiux-experience|w13-demo': {
                        table: 'sys_aix_experience'
                        id: '21e841014d9d82f06b9c3a10849e0be4'
                    }
                    'aiux-layout-widget|lifecycle': {
                        table: 'sys_aix_widget'
                        id: '3f193ecc45025a7a2068ebeddd599714'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-w13-w13-demo-claim-submit|claim.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: 'c56108d8fe77f94c12abc37916705238'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-w13-w13-demo-claim-submit|format.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: 'ef12202f3cc315db6dabfaad3bad52d6'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-w13-w13-demo-command-center-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '7ee33426b3419ef5bbcc00ca90fc2671'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-w13-w13-demo-command-center|claim.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '5e2e3b4274353d5b8199c26cf64ff2ed'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-w13-w13-demo-command-center|format.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '09ccc18617f4712a37fdf3d30cc0ee5d'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-w13-w13-demo-demo-guide-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '61138859c2315968ab0400ab65344d6d'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-w13-w13-demo-failure-patterns-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '04e5caee5984bcf2d8105d53844a3c63'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-w13-w13-demo-patterns|format.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: 'c8accfde5446cb69569f57d9f1c5e565'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-w13-w13-demo-quality-investigations-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '5ec3a017344d9512f0e6c447a985aae7'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-w13-w13-demo-recovery|format.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: 'f17202f93c64310fd56c8ca77e8f8a64'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-w13-w13-demo-submit-claim-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: 'f0afd4207aadbd0369ccf95179906652'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-w13-w13-demo-supplier-recovery-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '83fdd13212d736f6e70770ce5b2c558f'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-w13-w13-demo-warranty-claims-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: 'da8e30cfc8786dbff840e2bc4cf3b161'
                    }
                    'aiux-page-widget|x-jdemo-w13-w13-demo-command-center-page': {
                        table: 'sys_aix_widget'
                        id: '1d10d5751df3dd99bbb833f02ddc5907'
                    }
                    'aiux-page-widget|x-jdemo-w13-w13-demo-demo-guide-page': {
                        table: 'sys_aix_widget'
                        id: 'fdd44651016781bee0c2c42095c5a83b'
                    }
                    'aiux-page-widget|x-jdemo-w13-w13-demo-failure-patterns-page': {
                        table: 'sys_aix_widget'
                        id: 'a17eec8150931d3be2648b9dafd9a713'
                    }
                    'aiux-page-widget|x-jdemo-w13-w13-demo-quality-investigations-page': {
                        table: 'sys_aix_widget'
                        id: 'bfc81e319f062e3f09b96eca2361a6a7'
                    }
                    'aiux-page-widget|x-jdemo-w13-w13-demo-submit-claim-page': {
                        table: 'sys_aix_widget'
                        id: '23e704b0799100fff42b78f7795777fa'
                    }
                    'aiux-page-widget|x-jdemo-w13-w13-demo-supplier-recovery-page': {
                        table: 'sys_aix_widget'
                        id: '9ac5f0a60f1d984f647215f72806c0b1'
                    }
                    'aiux-page-widget|x-jdemo-w13-w13-demo-warranty-claims-page': {
                        table: 'sys_aix_widget'
                        id: '9db3404fffaef6f5b23d8260316162e1'
                    }
                    'aiux-page|x-jdemo-w13-w13-demo-command-center-page': {
                        table: 'sys_aix_page'
                        id: '13a958eb184e9d6eb1050984fc99cbb2'
                    }
                    'aiux-page|x-jdemo-w13-w13-demo-demo-guide-page': {
                        table: 'sys_aix_page'
                        id: '71d767b0692d3f95daf4b2f91d5f8750'
                    }
                    'aiux-page|x-jdemo-w13-w13-demo-failure-patterns-page': {
                        table: 'sys_aix_page'
                        id: '59a7cff2e07c2489dd215c2718c07a54'
                    }
                    'aiux-page|x-jdemo-w13-w13-demo-quality-investigations-page': {
                        table: 'sys_aix_page'
                        id: '55b70896a5c8a86e15edc9d9e4f282d3'
                    }
                    'aiux-page|x-jdemo-w13-w13-demo-submit-claim-page': {
                        table: 'sys_aix_page'
                        id: 'c335eb876190188827a2f895502fc8d6'
                    }
                    'aiux-page|x-jdemo-w13-w13-demo-supplier-recovery-page': {
                        table: 'sys_aix_page'
                        id: 'a791be469804b45a7ad05a99d26cd779'
                    }
                    'aiux-page|x-jdemo-w13-w13-demo-warranty-claims-page': {
                        table: 'sys_aix_page'
                        id: 'a0e02256e767915d691a43d44cbeb78a'
                    }
                    'aiux-project|x-jdemo-w13-w13-demo': {
                        table: 'sys_aix_project'
                        id: 'f68bc4569aba6d07b93b53e09a21c082'
                    }
                    'aiux-theme|w13-demo': {
                        table: 'sys_aix_theme'
                        id: '220961d662a5a239d0d7118cb5078712'
                    }
                    'aiux-widget|x-jdemo-w13-w13-demo-claim-submit': {
                        table: 'sys_aix_widget'
                        id: 'cd1ddb67b9e92c40a9dd6577fa6c70d7'
                    }
                    'aiux-widget|x-jdemo-w13-w13-demo-command-center': {
                        table: 'sys_aix_widget'
                        id: '9ea0f96630268bd8bb88e8b301e02a63'
                    }
                    'aiux-widget|x-jdemo-w13-w13-demo-demo-guide': {
                        table: 'sys_aix_widget'
                        id: '46c4f18b9309c2ef5e2968f80a8cb1d6'
                    }
                    'aiux-widget|x-jdemo-w13-w13-demo-patterns': {
                        table: 'sys_aix_widget'
                        id: '1d9c3df99b751a6caa3b3f373110c29b'
                    }
                    'aiux-widget|x-jdemo-w13-w13-demo-recovery': {
                        table: 'sys_aix_widget'
                        id: '646a5d2025e792c164b9e16691ac60d1'
                    }
                    bom_json: {
                        table: 'sys_module'
                        id: '877288af833546d7ab55f2661d045473'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '02bf1c0b6bab4525aed554855bfde820'
                    }
                    wisr_aiux_menu: {
                        table: 'sys_app_application'
                        id: '5e911c1445fe424aacc3cf7b77f1d2c1'
                    }
                    wisr_aiux_module_demo: {
                        table: 'sys_app_module'
                        id: '21336b37ab99428eb3026d79745e26f3'
                    }
                    wisr_aiux_module_open: {
                        table: 'sys_app_module'
                        id: '2bce9f18c99e4364a82ef655a88b9b83'
                    }
                }
            }
        }
    }
}
