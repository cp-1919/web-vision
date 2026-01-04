import { LitElement, html, css } from 'lit';

export class AppRoot extends LitElement {
  static styles = css`
    :host {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100vw;
      height: 100vh;
      margin: 0;
      padding: 0;
      background: #1a1a1a;
      font-family: Arial, sans-serif;
      overflow: hidden;
    }

    /* Canvas容器样式 */
    #canvasContainer {
      display: none;
      width: 100vw;
      height: 100vh;
      background: #000;
      position: relative;
      overflow: hidden;
    }

    /* 固定尺寸容器 */
    #fixedSizeContainer {
      width: 1280px;
      height: 720px;
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: #333;
      border: 2px solid #666;
      box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
      overflow: hidden;
    }

    #canvas {
      width: 100%;
      height: 100%;
      display: block;
    }

    :host(.fullscreen) #canvasContainer {
      display: block;
    }

    .hidden {
      display: none !important;
    }
  `;

  render() {
    return html`
      <div id="canvasContainer">
        <div id="fixedSizeContainer">
          <canvas id="canvas"></canvas>
        </div>
      </div>
    `;
  }
}

customElements.define('app-root', AppRoot);
