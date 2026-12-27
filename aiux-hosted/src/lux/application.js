import {navLayoutContext} from '@servicenow/aiux/aiux-components-nav';
import {i18n} from '@servicenow/aiux/aiux-services';
import {AppTheme} from './theme.js';

const NAV = [
  {icon: 'home', path: '/home', title: () => i18n.getMessage('Command Center')},
  {icon: 'circle-play', path: '/demo', title: () => i18n.getMessage('Demo Guide')},
  {icon: 'plus', path: '/submit', title: () => i18n.getMessage('Submit Claim')},
  {icon: 'list', path: '/claims', title: () => i18n.getMessage('Warranty Claims')},
  {icon: 'chart-line', path: '/patterns', title: () => i18n.getMessage('Failure Patterns')},
  {icon: 'briefcase', path: '/recovery', title: () => i18n.getMessage('Supplier Recovery')},
  {icon: 'shield-check', path: '/quality', title: () => i18n.getMessage('Quality Investigations')}
];

export default {
  layoutOverrides: {embedsHomeChat: true},
  appTheme: AppTheme,
  applicationLayout: 'aiux-nav-layout',

  setup(ctx) {
    const activeRoute = ctx.app?.routes?.find(r => r.active)?.route;
    const items = NAV.map(n => ({
      icon: n.icon,
      title: n.title(),
      action: {type: 'navigate', path: n.path},
      ...(activeRoute && activeRoute.startsWith(n.path) && {active: true})
    }));
    navLayoutContext.set({
      ...navLayoutContext.get(),
      appTitle: i18n.getMessage('Warranty Intelligence'),
      features: {unifiedExperience: true, chat: true, askOtto: true},
      items
    });
  },

  navigate() {
    return undefined;
  },

  teardown() {
    navLayoutContext.set({...navLayoutContext.get(), items: []});
  }
};
