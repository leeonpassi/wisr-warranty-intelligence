import {html, css} from 'lit';
import {customElement} from 'lit/decorators.js';
import {AIUXElement, decorators} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';
import {setDocumentTitle} from '../../utils/document-title.js';
import '../../components/page-header.js';
import '../../widgets/wisr-claim-submit/index.js';

const {acl} = decorators;

@acl([{decision: 'allow_if', securityAttribute: 'user_is_authenticated', id: 'wisr-page-auth'}])
@customElement('x-snc-wisr-wisr-aiux-submit-claim-page')
export default class SubmitClaimPage extends AIUXElement {
  static styles = css`
    :host { display: block; min-height: 100%; container-type: inline-size; }
  `;

  firstUpdated() {
    setDocumentTitle(i18n.getMessage('Submit a dealer claim'));
  }

  render() {
    return html`
      <main class="mx-auto flex max-w-7xl flex-col gap-4 p-4 lg:p-8">
        <x-snc-wisr-wisr-aiux-page-header
          eyebrow=${i18n.getMessage('Act 1')}
          heading=${i18n.getMessage('Submit a dealer claim')}
          subheading=${i18n.getMessage('A dealer files a warranty claim. Watch the agent team validate it, trace the component, confirm the pattern and propose supplier recovery.')}
        ></x-snc-wisr-wisr-aiux-page-header>
        <x-snc-wisr-wisr-aiux-claim-submit></x-snc-wisr-wisr-aiux-claim-submit>
      </main>
    `;
  }
}
