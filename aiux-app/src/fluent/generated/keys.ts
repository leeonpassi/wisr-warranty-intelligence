import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    'aiux-acl|experience:wisr-aiux|read|wisr-aiux-authenticated': {
                        table: 'sys_security_acl'
                        id: '15499effbb31449d8b688e167632174a'
                    }
                    'aiux-acl|x-snc-wisr-wisr-aiux-claim-submit|read|wisr-widget-auth': {
                        table: 'sys_security_acl'
                        id: 'acc34eb5014642108e6c8608f3131513'
                    }
                    'aiux-acl|x-snc-wisr-wisr-aiux-command-center-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: '1654503df61145ccaff0ef47b70754a2'
                    }
                    'aiux-acl|x-snc-wisr-wisr-aiux-command-center|read|wisr-widget-auth': {
                        table: 'sys_security_acl'
                        id: '4b72991545bf45aab369ec5739104427'
                    }
                    'aiux-acl|x-snc-wisr-wisr-aiux-demo-guide-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: 'a05288c2aa5d405393fd6b782a7c2c70'
                    }
                    'aiux-acl|x-snc-wisr-wisr-aiux-demo-guide|read|wisr-widget-auth': {
                        table: 'sys_security_acl'
                        id: '4827b1e436654678a4f2006755789736'
                    }
                    'aiux-acl|x-snc-wisr-wisr-aiux-failure-patterns-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: '954f16b474ba4d00b1a3dd9507ec9034'
                    }
                    'aiux-acl|x-snc-wisr-wisr-aiux-patterns|read|wisr-widget-auth': {
                        table: 'sys_security_acl'
                        id: 'bcf2ccf90a964ed490aa280b814a3947'
                    }
                    'aiux-acl|x-snc-wisr-wisr-aiux-quality-investigations-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: 'd3acc107b36040348d0e207a8f92488b'
                    }
                    'aiux-acl|x-snc-wisr-wisr-aiux-recovery|read|wisr-widget-auth': {
                        table: 'sys_security_acl'
                        id: 'e8484e2489e942cba6cfaa8376458af8'
                    }
                    'aiux-acl|x-snc-wisr-wisr-aiux-submit-claim-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: '23adeae29b9d4093a34214db547f2b74'
                    }
                    'aiux-acl|x-snc-wisr-wisr-aiux-supplier-recovery-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: '0f26d249e2ff46f08fe0712f8c815f3c'
                    }
                    'aiux-acl|x-snc-wisr-wisr-aiux-warranty-claims-page|read|wisr-page-auth': {
                        table: 'sys_security_acl'
                        id: 'eee366e600234af290a689da943d7a15'
                    }
                    'aiux-color-swatch|wisr-aiux': {
                        table: 'sys_aix_color_swatch'
                        id: 'f6aa460376ad68279521f81fcb0ab493'
                        deleted: true
                    }
                    'aiux-dependency|format.js': {
                        table: 'sys_aix_dependency'
                        id: '81ea9cd7b4a4b54b364034e0f340d043'
                    }
                    'aiux-dependency|page-header.js': {
                        table: 'sys_aix_dependency'
                        id: '1dd88e02f0281b150a695ab405df8642'
                    }
                    'aiux-experience-page-rel|x-snc-wisr-wisr-aiux-command-center-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: 'ffdfe5826b60cee27431d993e7789440'
                    }
                    'aiux-experience-page-rel|x-snc-wisr-wisr-aiux-demo-guide-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: '997cd62e0fdcefdcf12f73dc6067c90d'
                    }
                    'aiux-experience-page-rel|x-snc-wisr-wisr-aiux-failure-patterns-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: '0c56662830399c1d29cbbd5837d70450'
                    }
                    'aiux-experience-page-rel|x-snc-wisr-wisr-aiux-quality-investigations-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: '5e9bba5a234ac7d7f00b181b36a17551'
                    }
                    'aiux-experience-page-rel|x-snc-wisr-wisr-aiux-submit-claim-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: '786bf38a6f4121d831a282880f37c375'
                    }
                    'aiux-experience-page-rel|x-snc-wisr-wisr-aiux-supplier-recovery-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: '98158a9895f195afea30ca861f184053'
                    }
                    'aiux-experience-page-rel|x-snc-wisr-wisr-aiux-warranty-claims-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: '366f5083c911c0afcf457908733c769c'
                    }
                    'aiux-experience-prop|appHeadCss': {
                        table: 'sys_aix_experience_properties'
                        id: '9889b64fb2dbabee5b35b74454348399'
                    }
                    'aiux-experience-prop|appPlatform': {
                        table: 'sys_aix_experience_properties'
                        id: '4087aca4684b210128a2e7f8368f842a'
                    }
                    'aiux-experience-prop|appTailwindCss': {
                        table: 'sys_aix_experience_properties'
                        id: '17c0760fc5e05ca381a51fb79e0be80e'
                    }
                    'aiux-experience|wisr-aiux': {
                        table: 'sys_aix_experience'
                        id: 'bab607899678fa1b27ac470e6f5e998c'
                    }
                    'aiux-layout-widget|lifecycle': {
                        table: 'sys_aix_widget'
                        id: '6d857ba000ba7fa7956cf6c74a05a312'
                    }
                    'aiux-m2m-widget-dep|x-snc-wisr-wisr-aiux-claim-submit|format.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '5bbe9763ec95efa9e2b9d7363e415763'
                    }
                    'aiux-m2m-widget-dep|x-snc-wisr-wisr-aiux-command-center-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '6d365c692ea1febae2ed909d697d432e'
                    }
                    'aiux-m2m-widget-dep|x-snc-wisr-wisr-aiux-command-center|format.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: 'f3fcfe3940ccce3b40a833f13b6c4a3d'
                    }
                    'aiux-m2m-widget-dep|x-snc-wisr-wisr-aiux-demo-guide-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '0add328cf7a91bf646f72ffc57ba7595'
                    }
                    'aiux-m2m-widget-dep|x-snc-wisr-wisr-aiux-failure-patterns-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '332a8dbd8199f6ca58b4e38a06816862'
                    }
                    'aiux-m2m-widget-dep|x-snc-wisr-wisr-aiux-patterns|format.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '4b212fb7a193ecc980327be5221bdbcf'
                    }
                    'aiux-m2m-widget-dep|x-snc-wisr-wisr-aiux-quality-investigations-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: 'fce3e7d4f91162f9e17318a016cdff6b'
                    }
                    'aiux-m2m-widget-dep|x-snc-wisr-wisr-aiux-recovery|format.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '3c995f33d4e0e07e0fe589af60bee5f3'
                    }
                    'aiux-m2m-widget-dep|x-snc-wisr-wisr-aiux-submit-claim-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: 'b4bd4f3123cfe5768db47122c45f660b'
                    }
                    'aiux-m2m-widget-dep|x-snc-wisr-wisr-aiux-supplier-recovery-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '302315f75f3c2e780ed19c52a3a58b87'
                    }
                    'aiux-m2m-widget-dep|x-snc-wisr-wisr-aiux-warranty-claims-page|page-header.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '4a5ebeaa9484b7b9476202fec022bd24'
                    }
                    'aiux-page-widget|x-snc-wisr-wisr-aiux-command-center-page': {
                        table: 'sys_aix_widget'
                        id: 'bf9fc762b1aa110cbf927a7b3bcb0143'
                    }
                    'aiux-page-widget|x-snc-wisr-wisr-aiux-demo-guide-page': {
                        table: 'sys_aix_widget'
                        id: '80aa267cac9dc5d13c0a47ae4ecb410d'
                    }
                    'aiux-page-widget|x-snc-wisr-wisr-aiux-failure-patterns-page': {
                        table: 'sys_aix_widget'
                        id: '82e142e384585695213eda55b54d6dfd'
                    }
                    'aiux-page-widget|x-snc-wisr-wisr-aiux-quality-investigations-page': {
                        table: 'sys_aix_widget'
                        id: '26ee6d7ce64614dcc45df97ffb869c98'
                    }
                    'aiux-page-widget|x-snc-wisr-wisr-aiux-submit-claim-page': {
                        table: 'sys_aix_widget'
                        id: 'd89dead68e3e7b36ff9fdf1a958806d7'
                    }
                    'aiux-page-widget|x-snc-wisr-wisr-aiux-supplier-recovery-page': {
                        table: 'sys_aix_widget'
                        id: '54741eae9216fa80dff9f13145af0315'
                    }
                    'aiux-page-widget|x-snc-wisr-wisr-aiux-warranty-claims-page': {
                        table: 'sys_aix_widget'
                        id: '3d736a15063e214d0b4160099a8557bb'
                    }
                    'aiux-page|x-snc-wisr-wisr-aiux-command-center-page': {
                        table: 'sys_aix_page'
                        id: '6af70653432b5f606298979c532bb684'
                    }
                    'aiux-page|x-snc-wisr-wisr-aiux-demo-guide-page': {
                        table: 'sys_aix_page'
                        id: '1716b6a02607e3112a58081150aab3ff'
                    }
                    'aiux-page|x-snc-wisr-wisr-aiux-failure-patterns-page': {
                        table: 'sys_aix_page'
                        id: '9a7252e916985aa1e081d14b3547d91a'
                    }
                    'aiux-page|x-snc-wisr-wisr-aiux-quality-investigations-page': {
                        table: 'sys_aix_page'
                        id: 'cf3951f84bd30cddc8c71c43053d124d'
                    }
                    'aiux-page|x-snc-wisr-wisr-aiux-submit-claim-page': {
                        table: 'sys_aix_page'
                        id: '2f025f7b9271b1080cf3954719bf113e'
                    }
                    'aiux-page|x-snc-wisr-wisr-aiux-supplier-recovery-page': {
                        table: 'sys_aix_page'
                        id: '34bf2eb9fb76529f015e07d50200c977'
                    }
                    'aiux-page|x-snc-wisr-wisr-aiux-warranty-claims-page': {
                        table: 'sys_aix_page'
                        id: 'e19ccbfd122efa41bae0affd7f28af8e'
                    }
                    'aiux-project|x-snc-wisr-wisr-aiux': {
                        table: 'sys_aix_project'
                        id: '601f4394552406ff3c8927819948d0bc'
                    }
                    'aiux-theme|wisr-aiux': {
                        table: 'sys_aix_theme'
                        id: '3f32df1d361cd4458252174966578491'
                    }
                    'aiux-widget|x-snc-wisr-wisr-aiux-claim-submit': {
                        table: 'sys_aix_widget'
                        id: 'fe7052539bffcabb13ebe9aa832d025a'
                    }
                    'aiux-widget|x-snc-wisr-wisr-aiux-command-center': {
                        table: 'sys_aix_widget'
                        id: '9a5320b8cfa001900851df36a33989e0'
                    }
                    'aiux-widget|x-snc-wisr-wisr-aiux-demo-guide': {
                        table: 'sys_aix_widget'
                        id: 'cd307aefdc38726a31bcf811f6c1f9a0'
                    }
                    'aiux-widget|x-snc-wisr-wisr-aiux-patterns': {
                        table: 'sys_aix_widget'
                        id: 'c0ff9a3c2e2e9ff34c2e7b1de676b367'
                    }
                    'aiux-widget|x-snc-wisr-wisr-aiux-recovery': {
                        table: 'sys_aix_widget'
                        id: '7513e9fb0f73991c0e35ba711cca8c9e'
                    }
                    bom_json: {
                        table: 'sys_module'
                        id: 'f22dec4286764a54ad12e61a3a11257d'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '65f5b5097c4547f8982bc59bc01a9567'
                    }
                    'sys-analytics-app|wisr-aiux': {
                        table: 'sys_analytics_app'
                        id: '68511b4bd941a17613f0edeeebace19c'
                    }
                    wisr_aiux_menu: {
                        table: 'sys_app_application'
                        id: 'e44f768796ca4b1d9dad19b9011d6cba'
                    }
                    wisr_aiux_module_demo: {
                        table: 'sys_app_module'
                        id: '1a46141290014822947f13e94cd8f131'
                    }
                    wisr_aiux_module_open: {
                        table: 'sys_app_module'
                        id: '1c42b3a1d9b040c29ed2ccc164ef7fbd'
                    }
                }
                composite: [
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '36d8bca8837c4c69a6596e8ee86681f3'
                        key: {
                            application_file: '601f4394552406ff3c8927819948d0bc'
                            source_artifact: 'e30e43f4f49a40629c898a5688bb7597'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact'
                        id: 'e30e43f4f49a40629c898a5688bb7597'
                        key: {
                            name: 'aiux-source 601f4394552406ff3c8927819948d0bc'
                        }
                    },
                ]
            }
        }
    }
}
