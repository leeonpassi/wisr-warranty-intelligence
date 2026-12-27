import {html, css} from 'lit';
import {customElement} from 'lit/decorators.js';
import {AIUXElement, decorators} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';
import {setDocumentTitle} from '../../utils/document-title.js';
import '../../components/page-header.js';
import '../../widgets/wisr-command-center/index.js';

const {acl} = decorators;

@acl([{decision: 'allow_if', securityAttribute: 'user_is_authenticated', id: 'wisr-page-auth'}])
@customElement('x-jdemo-wisr-wisr-demo-command-center-page')
export default class CommandCenterPage extends AIUXElement {
  static styles = css`
    :host { display: block; min-height: 100%; container-type: inline-size; }
  `;

  firstUpdated() {
    setDocumentTitle(i18n.getMessage('Command Center'));
  }

  render() {
    return html`
      <main class="mx-auto flex max-w-7xl flex-col gap-4 p-4 lg:p-8">
        <x-jdemo-wisr-wisr-demo-command-center></x-jdemo-wisr-wisr-demo-command-center>
      </main>
    `;
  }
}
