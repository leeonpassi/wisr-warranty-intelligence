import {html, css} from 'lit';
import {customElement} from 'lit/decorators.js';
import {AIUXElement, decorators} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';
import {setDocumentTitle} from '../../utils/document-title.js';
import '../../components/page-header.js';
import '../../widgets/wisr-demo-guide/index.js';

const {acl} = decorators;

@acl([{decision: 'allow_if', securityAttribute: 'user_is_authenticated', id: 'wisr-page-auth'}])
@customElement('x-jdemo-wisr-wisr-demo-demo-guide-page')
export default class DemoGuidePage extends AIUXElement {
  static styles = css`:host { display: block; min-height: 100%; }`;

  firstUpdated() {
    setDocumentTitle(i18n.getMessage('Demo guide'));
  }

  render() {
    return html`<main class="mx-auto flex max-w-5xl flex-col gap-4 p-4 lg:p-8">
      <x-jdemo-wisr-wisr-demo-page-header
        eyebrow=${i18n.getMessage('15–20 minutes')}
        heading=${i18n.getMessage('Demo guide')}
        subheading=${i18n.getMessage('Eight acts from dealer claim to cash recovered. Steps tick off automatically from live data on the instance.')}
      ></x-jdemo-wisr-wisr-demo-page-header>
      <x-jdemo-wisr-wisr-demo-demo-guide></x-jdemo-wisr-wisr-demo-demo-guide>
    </main>`;
  }
}
