import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    'aiux-acl|experience:wisr-demo|read|wisr-demo-authenticated': {
                        table: 'sys_security_acl'
                        id: '3979d41569fc4b9cbabfbdb421ab85b8'
                    }
                    'aiux-acl|x-jdemo-wisr-wisr-demo-claim-submit|read|wisr-widget-auth': {
                        table: 'sys_security_acl'
                        id: 'c09633567ede446caf33081c32baa39a'
                    }
                    'aiux-acl|x-jdemo-wisr-wisr-demo-command-center-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: 'f30b25409e2f4fa3bde2bbcd0ab97ce6'
                    }
                    'aiux-acl|x-jdemo-wisr-wisr-demo-command-center|read|wisr-widget-auth': {
                        table: 'sys_security_acl'
                        id: '25bdffcc5ad64841a1cf3a0f8729bb39'
                    }
                    'aiux-acl|x-jdemo-wisr-wisr-demo-demo-guide-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: '726db108cd3543f5bdb60c38607b0e7b'
                    }
                    'aiux-acl|x-jdemo-wisr-wisr-demo-demo-guide|read|wisr-widget-auth': {
                        table: 'sys_security_acl'
                        id: '3f16e9f55c6c4717b16e2676821e6656'
                    }
                    'aiux-acl|x-jdemo-wisr-wisr-demo-failure-patterns-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: '15516e7901ff49d6b4e641cc219d65b3'
                    }
                    'aiux-acl|x-jdemo-wisr-wisr-demo-patterns|read|wisr-widget-auth': {
                        table: 'sys_security_acl'
                        id: '32178beee1984740b20a77fafc978350'
                    }
                    'aiux-acl|x-jdemo-wisr-wisr-demo-quality-investigations-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: '4c38a4f3531a4e40b684c5c91b0753d3'
                    }
                    'aiux-acl|x-jdemo-wisr-wisr-demo-recovery|read|wisr-widget-auth': {
                        table: 'sys_security_acl'
                        id: 'ac13f1b5e22a4af592e2046dbc5760f7'
                    }
                    'aiux-acl|x-jdemo-wisr-wisr-demo-submit-claim-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: '85a9054ea8fe44c58acfe373167acb1a'
                    }
                    'aiux-acl|x-jdemo-wisr-wisr-demo-supplier-recovery-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: 'bb72dea94800450ab65c25481fd899b1'
                    }
                    'aiux-acl|x-jdemo-wisr-wisr-demo-warranty-claims-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: '5ce5445214bb4761890c382c0cc0224d'
                    }
                    'aiux-dependency|claim.js': {
                        table: 'sys_aix_dependency'
                        id: '841ed0ed0f8430a9f7b1a733d0d0da6f'
                    }
                    'aiux-dependency|format.js': {
                        table: 'sys_aix_dependency'
                        id: 'de41d6ad41da4f4f6e7ec81f7b502d01'
                    }
                    'aiux-dependency|page-header.js': {
                        table: 'sys_aix_dependency'
                        id: '75c1ec1bda476c0d5849a63a0b7270f0'
                    }
                    'aiux-experience-page-rel|x-jdemo-wisr-wisr-demo-command-center-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: '335eddba430c9da8d53b143ec5310020'
                    }
                    'aiux-experience-page-rel|x-jdemo-wisr-wisr-demo-demo-guide-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: '9c1e44e6af288b81bea06040a70781e0'
                    }
                    'aiux-experience-page-rel|x-jdemo-wisr-wisr-demo-failure-patterns-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: '13d00f4f935efed323bad6e6bfc40bf5'
                    }
                    'aiux-experience-page-rel|x-jdemo-wisr-wisr-demo-quality-investigations-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: '3fac9dae535a265c45acce3704b294f3'
                    }
                    'aiux-experience-page-rel|x-jdemo-wisr-wisr-demo-submit-claim-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: '03a2184200d609764219e8cc0a2eac41'
                    }
                    'aiux-experience-page-rel|x-jdemo-wisr-wisr-demo-supplier-recovery-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: '2061ad61f9ff395cdf88b68b65098f2e'
                    }
                    'aiux-experience-page-rel|x-jdemo-wisr-wisr-demo-warranty-claims-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: '1817ded61083b06b4bfa8b756746d76c'
                    }
                    'aiux-experience-prop|appHeadCss': {
                        table: 'sys_aix_experience_properties'
                        id: '070171f29aafc5aa4a9fec21ad47d275'
                    }
                    'aiux-experience-prop|appPlatform': {
                        table: 'sys_aix_experience_properties'
                        id: '4ec51baf10da6e7e4f9fe64dcc92f117'
                    }
                    'aiux-experience-prop|appTailwindCss': {
                        table: 'sys_aix_experience_properties'
                        id: '5124f43098f0b722eee7c2705bdbd505'
                    }
                    'aiux-experience|wisr-demo': {
                        table: 'sys_aix_experience'
                        id: 'f8930a8418881d716f3e4c086cc48fb8'
                    }
                    'aiux-layout-widget|lifecycle': {
                        table: 'sys_aix_widget'
                        id: 'eecac940df64990ae9f9534718553870'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-wisr-wisr-demo-claim-submit|claim.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: 'd6516aab49079bef694862e385c9d78c'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-wisr-wisr-demo-claim-submit|format.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: 'acf70c8672ed579ad5ecc275fc45efe7'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-wisr-wisr-demo-command-center-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '7e69b2b00f96e2a67b4c0ab1a4f5fd9e'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-wisr-wisr-demo-command-center|claim.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '034e74fd9a9168e93da17e4e21bb8350'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-wisr-wisr-demo-command-center|format.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: 'c9709fd12df4bda0cff14b9ba9a6be6e'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-wisr-wisr-demo-demo-guide-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '7166f3e9f836e8dea6fc616f866d73db'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-wisr-wisr-demo-failure-patterns-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '8ef155704cfb3197be96398174df4fb1'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-wisr-wisr-demo-patterns|format.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '419c4ae14763592a0a4e059e59e09c48'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-wisr-wisr-demo-quality-investigations-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: 'ca273d7ebed8398497f06b75ba63f575'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-wisr-wisr-demo-recovery|format.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '5f75018a16193d32d8b79955497c252e'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-wisr-wisr-demo-submit-claim-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '05505aafa791c96d82055c2b2f88c911'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-wisr-wisr-demo-supplier-recovery-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '9d9ff6a6b88f31737568cca434ee4cb8'
                    }
                    'aiux-m2m-widget-dep|x-jdemo-wisr-wisr-demo-warranty-claims-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '7cc85a7369340297b4979d7c8984d2f4'
                    }
                    'aiux-page-widget|x-jdemo-wisr-wisr-demo-command-center-page': {
                        table: 'sys_aix_widget'
                        id: 'f31ba8595a4a87fc96240f920596529c'
                    }
                    'aiux-page-widget|x-jdemo-wisr-wisr-demo-demo-guide-page': {
                        table: 'sys_aix_widget'
                        id: '8cf9431e200e69d7a68f1738b4c020be'
                    }
                    'aiux-page-widget|x-jdemo-wisr-wisr-demo-failure-patterns-page': {
                        table: 'sys_aix_widget'
                        id: '15652253171e4e0548bbef22fd4c5f4a'
                    }
                    'aiux-page-widget|x-jdemo-wisr-wisr-demo-quality-investigations-page': {
                        table: 'sys_aix_widget'
                        id: '8cb6b1dee14fc276c6a52566720cce95'
                    }
                    'aiux-page-widget|x-jdemo-wisr-wisr-demo-submit-claim-page': {
                        table: 'sys_aix_widget'
                        id: 'e0a773f2dddb0c31e23f5609a6c39d21'
                    }
                    'aiux-page-widget|x-jdemo-wisr-wisr-demo-supplier-recovery-page': {
                        table: 'sys_aix_widget'
                        id: '11d4e9b3333509e8b1da6d3e180a9660'
                    }
                    'aiux-page-widget|x-jdemo-wisr-wisr-demo-warranty-claims-page': {
                        table: 'sys_aix_widget'
                        id: 'cbd2469b380a5cf975f3faa21f0235c0'
                    }
                    'aiux-page|x-jdemo-wisr-wisr-demo-command-center-page': {
                        table: 'sys_aix_page'
                        id: 'a59651e33b9aae33e010752872d9d8db'
                    }
                    'aiux-page|x-jdemo-wisr-wisr-demo-demo-guide-page': {
                        table: 'sys_aix_page'
                        id: 'e41ac5916116399fd87fbf0999403a8c'
                    }
                    'aiux-page|x-jdemo-wisr-wisr-demo-failure-patterns-page': {
                        table: 'sys_aix_page'
                        id: '81af2d3cf4635770342a41a8ffc7e36c'
                    }
                    'aiux-page|x-jdemo-wisr-wisr-demo-quality-investigations-page': {
                        table: 'sys_aix_page'
                        id: '36f8032df9a5782ebf665fd2f8ac904f'
                    }
                    'aiux-page|x-jdemo-wisr-wisr-demo-submit-claim-page': {
                        table: 'sys_aix_page'
                        id: '9cf533692893b8a07e431d36b3a57238'
                    }
                    'aiux-page|x-jdemo-wisr-wisr-demo-supplier-recovery-page': {
                        table: 'sys_aix_page'
                        id: '3e52dd76f4764cf0b745631e52412ba5'
                    }
                    'aiux-page|x-jdemo-wisr-wisr-demo-warranty-claims-page': {
                        table: 'sys_aix_page'
                        id: '649b628b3df95e457e73879991dc1bda'
                    }
                    'aiux-project|x-jdemo-wisr-wisr-demo': {
                        table: 'sys_aix_project'
                        id: '97ef378706c3283368dbd93eb663ee55'
                    }
                    'aiux-theme|wisr-demo': {
                        table: 'sys_aix_theme'
                        id: 'deb9bd4eb89f25d8396ed9baff1a460a'
                    }
                    'aiux-widget|x-jdemo-wisr-wisr-demo-claim-submit': {
                        table: 'sys_aix_widget'
                        id: 'cb590b38d91aa5f241d654157ab3a4c6'
                    }
                    'aiux-widget|x-jdemo-wisr-wisr-demo-command-center': {
                        table: 'sys_aix_widget'
                        id: '61e39555e53c8bf16300558ebf8f9df4'
                    }
                    'aiux-widget|x-jdemo-wisr-wisr-demo-demo-guide': {
                        table: 'sys_aix_widget'
                        id: 'de4ea74679da14118eb039a96f9f9f4f'
                    }
                    'aiux-widget|x-jdemo-wisr-wisr-demo-patterns': {
                        table: 'sys_aix_widget'
                        id: 'bf16016131e0ac8f96e91fd8e613a76d'
                    }
                    'aiux-widget|x-jdemo-wisr-wisr-demo-recovery': {
                        table: 'sys_aix_widget'
                        id: '8cb36941ac200bdd587473c117ff46e5'
                    }
                    bom_json: {
                        table: 'sys_module'
                        id: '8fb5161d64b74f8084e9f093d24d8db2'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '08bf727c84b34976889c85eee8619763'
                    }
                    'sys-analytics-app|wisr-demo': {
                        table: 'sys_analytics_app'
                        id: '488706d7ffe71b6c2563960f264e33bf'
                    }
                    wisr_aiux_menu: {
                        table: 'sys_app_application'
                        id: '90541aab2ea2439bb593d1cd54f9c4e8'
                    }
                    wisr_aiux_module_demo: {
                        table: 'sys_app_module'
                        id: '07245587e1f343e4b1565d72277bdeb2'
                    }
                    wisr_aiux_module_open: {
                        table: 'sys_app_module'
                        id: '176d618276ec4cdf966cc5621c26a4a1'
                    }
                }
                composite: [
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '25d84eced7c243958282a4c91190d4e8'
                        key: {
                            application_file: '97ef378706c3283368dbd93eb663ee55'
                            source_artifact: '304d4a77b1be442ea3e03c81ee1ce347'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact'
                        id: '304d4a77b1be442ea3e03c81ee1ce347'
                        key: {
                            name: 'aiux-source 97ef378706c3283368dbd93eb663ee55'
                        }
                    },
                ]
            }
        }
    }
}
