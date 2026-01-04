import { LitElement, html, css } from 'lit';

export class LoadingContainer extends LitElement {
  static properties = {
    message: { type: String }
  };

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: white;
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(26, 26, 26, 0.95);
      z-index: 2000;
    }

    .spinner {
      width: 50px;
      height: 50px;
      border: 5px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      border-top-color: #667eea;
      animation: spin 1s ease-in-out infinite;
      margin-bottom: 20px;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .loading-text {
      font-size: 16px;
      color: #ccc;
    }
  `;

  constructor() {
    super();
    this.message = '加载中...';
  }

  render() {
    return html`
      <div class="spinner"></div>
      <div class="loading-text">${this.message}</div>
    `;
  }
}

customElements.define('loading-container', LoadingContainer);
