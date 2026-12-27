import {html, css} from 'lit';
import {customElement} from 'lit/decorators.js';
import {AIUXElement, decorators} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';
import {setDocumentTitle} from '../../utils/document-title.js';
import '../../components/page-header.js';
import '../../widgets/wisr-recovery/index.js';

const {acl} = decorators;

@acl([{decision: 'allow_if', securityAttribute: 'user_is_authenticated', id: 'wisr-page-auth'}])
@customElement('x-jdemo-wisr-wisr-demo-supplier-recovery-page')
export default class SupplierRecoveryPage extends AIUXElement {
  static styles = css`
    :host { display: block; min-height: 100%; container-type: inline-size; }
  `;

  firstUpdated() {
    setDocumentTitle(i18n.getMessage('Supplier recovery'));
  }

  render() {
    return html`
      <main class="mx-auto flex max-w-7xl flex-col gap-4 p-4 lg:p-8">
        <x-jdemo-wisr-wisr-demo-page-header
          eyebrow=${i18n.getMessage('Acts 4 and 6')}
          heading=${i18n.getMessage('Supplier recovery')}
          subheading=${i18n.getMessage('Contract-based recovery proposals per supplier. Approve as the warranty manager, then record what the supplier paid.')}
        ></x-jdemo-wisr-wisr-demo-page-header>
        <x-jdemo-wisr-wisr-demo-recovery></x-jdemo-wisr-wisr-demo-recovery>
      </main>
    `;
  }
}
