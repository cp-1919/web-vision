import { LitElement, html, css } from 'lit';

export class CameraSelector extends LitElement {
  static properties = {
    availableCameras: { type: Array },
    selectedCameraId: { type: String },
    isLoading: { type: Boolean }
  };

  static styles = css`
    :host {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      background: rgba(0, 0, 0, 0.8);
      z-index: 1000;
    }

    .modal {
      width: 90%;
      max-width: 1200px;
      max-height: 90vh;
      overflow-y: auto;
      background: #2a2a2a;
      border-radius: 20px;
      padding: 30px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
    }

    h2 {
      color: white;
      text-align: center;
      margin-bottom: 30px;
      font-size: 28px;
    }

    .loading-text {
      color: white;
      text-align: center;
      padding: 40px;
      font-size: 18px;
    }

    .error-message {
      color: #ff6b6b;
      text-align: center;
      padding: 20px;
      background: rgba(255, 107, 107, 0.1);
      border-radius: 10px;
      margin: 20px 0;
    }

    .camera-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .camera-card {
      background: #1a1a1a;
      border-radius: 10px;
      padding: 15px;
      cursor: pointer;
      transition: all 0.3s ease;
      border: 2px solid transparent;
    }

    .camera-card:hover {
      transform: translateY(-5px);
      border-color: #667eea;
      box-shadow: 0 5px 20px rgba(102, 126, 234, 0.3);
    }

    .camera-card.selected {
      border-color: #667eea;
      box-shadow: 0 5px 20px rgba(102, 126, 234, 0.5);
    }

    .camera-video {
      width: 100%;
      height: 200px;
      background: #000;
      border-radius: 5px;
      margin-bottom: 10px;
      object-fit: cover;
    }

    .camera-video.placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      color: #666;
    }

    .camera-info {
      color: white;
      padding: 10px;
    }

    .camera-label {
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 5px;
    }

    .camera-id {
      font-size: 12px;
      color: #888;
      word-break: break-all;
    }

    .error-text {
      color: #ff6b6b;
      font-size: 12px;
      margin-top: 5px;
    }
  `;

  constructor() {
    super();
    this.availableCameras = [];
    this.selectedCameraId = null;
    this.isLoading = false;
  }

  async loadCameras() {
    this.isLoading = true;
    this.requestUpdate();
  }

  selectCamera(cameraId, cardElement) {
    // 移除之前选中的样式
    this.availableCameras.forEach(camera => {
      const card = this.shadowRoot.querySelector(`[data-camera-id="${camera.deviceId}"]`);
      if (card) {
        card.classList.remove('selected');
      }
    });

    // 添加选中样式
    cardElement.classList.add('selected');
    this.selectedCameraId = cameraId;

    // 触发选择事件
    this.dispatchEvent(new CustomEvent('camera-selected', {
      detail: { cameraId },
      bubbles: true,
      composed: true
    }));
  }

  render() {
    return html`
      <div class="modal">
        <h2>选择摄像头</h2>

        ${this.isLoading
          ? html`<div class="loading-text">正在获取摄像头列表...</div>`
          : this.availableCameras.length === 0
            ? html`<div class="error-message">未检测到任何摄像头设备</div>`
            : html`
                <div class="camera-grid">
                  ${this.availableCameras.map((camera, index) => html`
                    <div
                      class="camera-card"
                      data-camera-id="${camera.deviceId}"
                      @click=${(e) => this.selectCamera(camera.deviceId, e.currentTarget)}
                    >
                      ${camera.video
                        ? html`<video class="camera-video" .srcObject=${camera.stream} autoplay muted></video>`
                        : html`<div class="camera-video placeholder">无法访问</div>`
                      }
                      <div class="camera-info">
                        <div class="camera-label">${camera.label || `摄像头 ${index + 1}`}</div>
                        <div class="camera-id">${camera.deviceId}</div>
                        ${camera.error
                          ? html`<div class="error-text">错误: ${camera.error}</div>`
                          : ''
                        }
                      </div>
                    </div>
                  `)}
                </div>
              `
        }
      </div>
    `;
  }
}

customElements.define('camera-selector', CameraSelector);
