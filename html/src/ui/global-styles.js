// 全局样式定义
export const globalStyles = `
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    margin: 0;
    padding: 0;
    background: #1a1a1a;
    font-family: Arial, sans-serif;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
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

  /* 全屏模式样式 */
  .fullscreen body {
    background: #000;
  }

  .fullscreen #canvas {
    width: 100vw !important;
    height: 100vh !important;
    display: block !important;
  }
`;

// 应用全局样式到文档
export function applyGlobalStyles() {
  const style = document.createElement('style');
  style.textContent = globalStyles;
  document.head.appendChild(style);

  // 不再自动创建 DOM 元素，假设元素已存在于 HTML 中
}

