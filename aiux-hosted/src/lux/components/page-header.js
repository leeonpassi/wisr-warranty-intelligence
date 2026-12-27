import {html, css, nothing} from 'lit';
import {customElement, property} from 'lit/decorators.js';
import {AIUXElement} from '@servicenow/aiux/aiux-components-core';

@customElement('x-jdemo-wisr-wisr-demo-page-header')
export default class PageHeader extends AIUXElement {
  @property({type: String}) eyebrow = '';
  @property({type: String}) heading = '';
  @property({type: String}) subheading = '';

  static styles = css`:host { display: block; }`;

  render() {
    return html`<header class="flex flex-col gap-2 pb-2">
      ${this.eyebrow ? html`<span class="aiux-badge aiux-badge-primary aiux-badge-outline aiux-badge-sm w-fit">${this.eyebrow}</span>` : nothing}
      <h1 class="text-2xl font-bold tracking-tight text-base-content break-words">${this.heading}</h1>
      ${this.subheading ? html`<p class="max-w-3xl text-sm text-text-secondary break-words">${this.subheading}</p>` : nothing}
    </header>`;
  }
}
