import {isServer} from 'lit';
import {i18n} from '@servicenow/aiux/aiux-services';

/** Sets the browser tab title (WCAG 2.4.2). */
export function setDocumentTitle(pageTitle) {
  if (isServer) return;
  document.title = `${pageTitle} | ${i18n.getMessage('Warranty Intelligence')}`;
}
