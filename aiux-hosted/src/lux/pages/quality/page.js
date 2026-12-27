import {html, css} from 'lit';
import {customElement} from 'lit/decorators.js';
import {AIUXElement, decorators} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';
import '@servicenow/aiux/aiux-components-list';
import {ListDataManager} from '@servicenow/aiux/aiux-components-list';
import {navigate} from '@servicenow/aiux/aiux-client';
import {setDocumentTitle} from '../../utils/document-title.js';
import '../../components/page-header.js';

const TABLE = 'u_wisr_quality_investigation';
const SCOPE = 'ORDERBYDESCsys_created_on';

const {acl} = decorators;

@acl([{decision: 'allow_if', securityAttribute: 'user_is_authenticated', id: 'wisr-page-auth'}])
@customElement('x-jdemo-wisr-wisr-demo-quality-investigations-page')
export default class QualityInvestigationsPage extends AIUXElement {
  // display: contents keeps the nav layout's flex height chain for aiux-list-connected
  static styles = css`:host { display: contents; }`;

  static async loader(ctx) {
    const pattern = ctx.query?.pattern;
    const query = ctx.query?.sysparm_query ?? '';
    const fixedQuery = pattern && /^[0-9a-f]{32}$/.test(pattern) ? 'u_pattern=' + pattern : SCOPE;
    const data = await ListDataManager.fetch({table: TABLE, query, fixedQuery}).catch(() => null);
    return {data, query, fixedQuery};
  }

  firstUpdated() {
    setDocumentTitle(i18n.getMessage('Quality investigations'));
  }

  _open(e) {
    const {referenceTable, referenceSysId, listTable, listSysId} = e.detail || {};
    const table = referenceTable || listTable;
    const sysId = referenceSysId || listSysId;
    if (table && sysId) navigate('/record/' + table + '/' + sysId);
  }

  render() {
    const {data, query, fixedQuery} = this.loaderData || {};
    return html`
      <div class="flex min-h-0 min-w-0 flex-1 flex-col gap-4 p-4 lg:p-8">
        <x-jdemo-wisr-wisr-demo-page-header
          heading=${i18n.getMessage('Quality investigations')}
          subheading=${i18n.getMessage('8D investigations the Quality Coordination Agent opened per supplier, with suspect batches and containment actions.')}
        ></x-jdemo-wisr-wisr-demo-page-header>
        <aiux-list-connected
          class="min-h-0"
          table=${TABLE}
          .query=${query || ''}
          .fixedQuery=${fixedQuery || ''}
          .data=${data}
          .listOptions=${{
            heading: i18n.getMessage('Quality investigations'),
            showRefreshButton: true,
            showZingSearch: true,
            showConditionBuilderButton: true,
            showCount: true,
            showReadableFixedQuery: true,
            selectionEnabled: false
          }}
          @aiux-list-connected:reference-link-clicked=${this._open}
        ></aiux-list-connected>
      </div>
    `;
  }
}
