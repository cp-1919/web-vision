/**
 * iframe管理器 - 管理外部应用的iframe实例
 * 提供沙箱隔离、生命周期管理和状态监控
 */

class IframeManager {
  constructor() {
    this.iframes = new Map(); // 存储所有iframe实例，key: iframeId, value: IframeInstance
    this.nextId = 1; // ID自增器
  }

  /**
   * 创建新的iframe实例
   * @param {Object} options - 配置选项
   * @param {string} options.src - iframe源地址
   * @param {string} options.sandbox - sandbox属性，如 "allow-scripts allow-same-origin"
   * @param {string} options.name - iframe名称
   * @param {boolean} options.transparent - 是否透明
   * @param {Function} options.onLoad - 加载完成回调
   * @param {Function} options.onError - 错误回调
   * @returns {string} iframeId
   */
  create(options = {}) {
    const {
      src = '',
      sandbox = 'allow-scripts allow-same-origin',
      name = '',
      transparent = false,
      onLoad = null,
      onError = null,
    } = options;

    // 生成唯一ID
    const iframeId = `iframe_${this.nextId++}`;

    // 创建iframe元素
    const iframe = document.createElement('iframe');
    iframe.id = iframeId;
    iframe.src = src;
    iframe.name = name || iframeId;
    iframe.sandbox = sandbox;
    iframe.style.border = 'none';
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.position = 'absolute';
    iframe.style.top = '-9999px'; // 初始隐藏
    iframe.style.left = '-9999px';

    if (transparent) {
      iframe.style.backgroundColor = 'transparent';
    }

    // 创建iframe实例对象
    const instance = {
      id: iframeId,
      element: iframe,
      src,
      sandbox,
      name: name || iframeId,
      state: 'creating', // creating, ready, error, destroyed
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
      eventListeners: new Map(), // 存储事件监听器
      metadata: {
        title: '',
        url: '',
        ready: false,
        error: null,
      },
    };

    // 设置加载事件监听器
    iframe.addEventListener('load', () => {
      instance.state = 'ready';
      instance.metadata.ready = true;
      instance.lastActiveAt = Date.now();

      if (onLoad) {
        try {
          onLoad(instance);
        } catch (error) {
          console.error(`[IframeManager] Error in onLoad callback for ${iframeId}:`, error);
        }
      }

      console.log(`[IframeManager] iframe ${iframeId} loaded successfully`);
    });

    // 设置错误事件监听器
    iframe.addEventListener('error', (error) => {
      instance.state = 'error';
      instance.metadata.error = error;
      instance.lastActiveAt = Date.now();

      if (onError) {
        try {
          onError(error, instance);
        } catch (err) {
          console.error(`[IframeManager] Error in onError callback for ${iframeId}:`, err);
        }
      }

      console.error(`[IframeManager] iframe ${iframeId} failed to load:`, error);
    });

    // 添加到DOM
    document.body.appendChild(iframe);

    // 存储到管理映射
    this.iframes.set(iframeId, instance);

    console.log(`[IframeManager] Created iframe ${iframeId} with src: ${src}`);

    return iframeId;
  }

  /**
   * 销毁iframe实例
   * @param {string} iframeId - iframe ID
   * @returns {boolean} 是否成功销毁
   */
  destroy(iframeId) {
    const instance = this.iframes.get(iframeId);

    if (!instance) {
      console.warn(`[IframeManager] Attempted to destroy non-existent iframe: ${iframeId}`);
      return false;
    }

    try {
      // 移除所有事件监听器
      this.removeAllEventListeners(iframeId);

      // 清理iframe内容
      try {
        instance.element.src = 'about:blank';
      } catch (e) {
        // 忽略访问错误
      }

      // 从DOM中移除
      if (instance.element.parentNode) {
        instance.element.parentNode.removeChild(instance.element);
      }

      // 更新状态
      instance.state = 'destroyed';
      instance.destroyedAt = Date.now();

      // 从管理映射中删除
      this.iframes.delete(iframeId);

      console.log(`[IframeManager] Destroyed iframe ${iframeId}`);

      return true;
    } catch (error) {
      console.error(`[IframeManager] Error destroying iframe ${iframeId}:`, error);
      return false;
    }
  }

  /**
   * 根据ID获取iframe实例
   * @param {string} iframeId - iframe ID
   * @returns {Object|null} iframe实例或null
   */
  get(iframeId) {
    return this.iframes.get(iframeId) || null;
  }

  /**
   * 获取所有iframe实例
   * @returns {Array} 所有iframe实例数组
   */
  getAll() {
    return Array.from(this.iframes.values());
  }

  /**
   * 检查iframe是否存在
   * @param {string} iframeId - iframe ID
   * @returns {boolean} 是否存在
   */
  exists(iframeId) {
    return this.iframes.has(iframeId);
  }

  /**
   * 获取iframe状态
   * @param {string} iframeId - iframe ID
   * @returns {string|null} 状态或null
   */
  getState(iframeId) {
    const instance = this.iframes.get(iframeId);
    return instance ? instance.state : null;
  }

  /**
   * 切换iframe可见性
   * @param {string} iframeId - iframe ID
   * @param {boolean} visible - 是否可见
   * @returns {boolean} 是否成功
   */
  setVisible(iframeId, visible) {
    const instance = this.iframes.get(iframeId);

    if (!instance) {
      console.warn(`[IframeManager] Attempted to show/hide non-existent iframe: ${iframeId}`);
      return false;
    }

    instance.element.style.display = visible ? 'block' : 'none';
    instance.lastActiveAt = Date.now();

    return true;
  }

  /**
   * 设置iframe位置和大小
   * @param {string} iframeId - iframe ID
   * @param {Object} bounds - 边界对象 {x, y, width, height}
   * @returns {boolean} 是否成功
   */
  setBounds(iframeId, bounds) {
    const instance = this.iframes.get(iframeId);

    if (!instance) {
      console.warn(`[IframeManager] Attempted to set bounds for non-existent iframe: ${iframeId}`);
      return false;
    }

    const { x, y, width, height } = bounds;

    if (typeof x === 'number') instance.element.style.left = `${x}px`;
    if (typeof y === 'number') instance.element.style.top = `${y}px`;
    if (typeof width === 'number') instance.element.style.width = `${width}px`;
    if (typeof height === 'number') instance.element.style.height = `${height}px`;

    instance.lastActiveAt = Date.now();

    return true;
  }

  /**
   * 添加事件监听器
   * @param {string} iframeId - iframe ID
   * @param {string} eventName - 事件名称
   * @param {Function} handler - 事件处理函数
   */
  addEventListener(iframeId, eventName, handler) {
    const instance = this.iframes.get(iframeId);

    if (!instance) {
      console.warn(`[IframeManager] Attempted to add listener to non-existent iframe: ${iframeId}`);
      return;
    }

    // 在iframe元素上添加监听器
    instance.element.addEventListener(eventName, handler);

    // 记录监听器以便后续移除
    if (!instance.eventListeners.has(eventName)) {
      instance.eventListeners.set(eventName, new Set());
    }
    instance.eventListeners.get(eventName).add(handler);
  }

  /**
   * 移除事件监听器
   * @param {string} iframeId - iframe ID
   * @param {string} eventName - 事件名称
   * @param {Function} handler - 事件处理函数
   */
  removeEventListener(iframeId, eventName, handler) {
    const instance = this.iframes.get(iframeId);

    if (!instance) {
      console.warn(`[IframeManager] Attempted to remove listener from non-existent iframe: ${iframeId}`);
      return;
    }

    instance.element.removeEventListener(eventName, handler);

    if (instance.eventListeners.has(eventName)) {
      instance.eventListeners.get(eventName).delete(handler);
    }
  }

  /**
   * 移除所有事件监听器
   * @param {string} iframeId - iframe ID
   */
  removeAllEventListeners(iframeId) {
    const instance = this.iframes.get(iframeId);

    if (!instance) {
      return;
    }

    // 移除所有记录的事件监听器
    for (const [eventName, handlers] of instance.eventListeners.entries()) {
      for (const handler of handlers) {
        instance.element.removeEventListener(eventName, handler);
      }
    }

    instance.eventListeners.clear();
  }

  /**
   * 获取iframe的window对象（注意：受同源策略限制）
   * @param {string} iframeId - iframe ID
   * @returns {Window|null} window对象或null
   */
  getWindow(iframeId) {
    const instance = this.iframes.get(iframeId);

    if (!instance) {
      console.warn(`[IframeManager] Attempted to get window of non-existent iframe: ${iframeId}`);
      return null;
    }

    try {
      return instance.element.contentWindow;
    } catch (error) {
      console.error(`[IframeManager] Cross-origin access denied for iframe ${iframeId}:`, error);
      return null;
    }
  }

  /**
   * 获取iframe的document对象（注意：受同源策略限制）
   * @param {string} iframeId - iframe ID
   * @returns {Document|null} document对象或null
   */
  getDocument(iframeId) {
    const window = this.getWindow(iframeId);
    return window ? window.document : null;
  }

  /**
   * 向iframe发送消息
   * @param {string} iframeId - iframe ID
   * @param {any} data - 消息数据
   * @param {string} targetOrigin - 目标源（建议使用'*'）
   */
  postMessage(iframeId, data, targetOrigin = '*') {
    const window = this.getWindow(iframeId);

    if (!window) {
      return false;
    }

    try {
      window.postMessage(data, targetOrigin);
      return true;
    } catch (error) {
      console.error(`[IframeManager] Failed to post message to iframe ${iframeId}:`, error);
      return false;
    }
  }

  /**
   * 清理所有已销毁或超时的iframe
   * @param {number} maxAge - 最大存活时间（毫秒），默认5分钟
   * @returns {number} 清理的iframe数量
   */
  cleanup(maxAge = 5 * 60 * 1000) {
    const now = Date.now();
    let cleaned = 0;

    for (const [iframeId, instance] of this.iframes.entries()) {
      // 清理已销毁的
      if (instance.state === 'destroyed') {
        this.destroy(iframeId);
        cleaned++;
        continue;
      }

      // 清理超时的
      if (instance.state === 'error' && now - instance.createdAt > maxAge) {
        this.destroy(iframeId);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      console.log(`[IframeManager] Cleaned up ${cleaned} iframes`);
    }

    return cleaned;
  }

  /**
   * 获取统计信息
   * @returns {Object} 统计信息
   */
  getStats() {
    const stats = {
      total: this.iframes.size,
      byState: {
        creating: 0,
        ready: 0,
        error: 0,
        destroyed: 0,
      },
      oldest: null,
      newest: null,
    };

    for (const instance of this.iframes.values()) {
      stats.byState[instance.state]++;

      if (!stats.oldest || instance.createdAt < stats.oldest.createdAt) {
        stats.oldest = {
          id: instance.id,
          createdAt: instance.createdAt,
          age: Date.now() - instance.createdAt,
        };
      }

      if (!stats.newest || instance.createdAt > stats.newest.createdAt) {
        stats.newest = {
          id: instance.id,
          createdAt: instance.createdAt,
          age: Date.now() - instance.createdAt,
        };
      }
    }

    return stats;
  }

  /**
   * 销毁所有iframe
   * @returns {number} 销毁的数量
   */
  destroyAll() {
    const count = this.iframes.size;

    for (const iframeId of this.iframes.keys()) {
      this.destroy(iframeId);
    }

    console.log(`[IframeManager] Destroyed all ${count} iframes`);

    return count;
  }
}

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
  module.exports = IframeManager;
} else if (typeof window !== 'undefined') {
  window.IframeManager = IframeManager;
}
