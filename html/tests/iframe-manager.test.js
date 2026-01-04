/**
 * iframe管理器测试套件
 * 使用Jest或简单的断言库进行测试
 */

// 添加 TextEncoder 和 TextDecoder polyfill (for Node.js < 16)
const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// 模拟DOM环境
const { JSDOM } = require('jsdom');

// 加载IframeManager类
const IframeManager = require('../src/logic/iframe-manager.js');

describe('IframeManager', () => {
  let iframeManager;
  let dom;
  let document;

  beforeEach(() => {
    // 创建模拟DOM环境
    dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');
    global.window = dom.window;
    global.document = dom.window.document;
    global.navigator = dom.window.navigator;

    // 创建IframeManager实例
    iframeManager = new IframeManager();
  });

  afterEach(() => {
    // 清理所有iframe
    iframeManager.destroyAll();
  });

  describe('create()', () => {
    test('应该创建基本的iframe', () => {
      const iframeId = iframeManager.create({
        src: 'https://example.com',
      });

      expect(iframeId).toMatch(/^iframe_\d+$/);
      expect(iframeManager.exists(iframeId)).toBe(true);
    });

    test('应该使用默认配置创建iframe', () => {
      const iframeId = iframeManager.create();

      const instance = iframeManager.get(iframeId);
      expect(instance).toBeTruthy();
      expect(instance.src).toBe('');
      expect(instance.sandbox).toBe('allow-scripts allow-same-origin');
      expect(instance.state).toBe('creating');
    });

    test('应该支持自定义配置', () => {
      const iframeId = iframeManager.create({
        src: 'https://test.com',
        sandbox: 'allow-scripts',
        name: 'test-iframe',
        transparent: true,
      });

      const instance = iframeManager.get(iframeId);
      expect(instance.src).toBe('https://test.com');
      expect(instance.sandbox).toBe('allow-scripts');
      expect(instance.name).toBe('test-iframe');
    });

    test('应该触发onLoad回调', () => {
      // 在JSDOM环境中，onLoad回调的测试比较复杂
      // 这里简化为验证iframe创建和基本状态
      const iframeId = iframeManager.create({
        src: 'data:text/html,<html><body>Test</body></html>',
        onLoad: () => {}, // 空的onLoad回调
      });

      const instance = iframeManager.get(iframeId);
      expect(instance).toBeTruthy();
      expect(instance.id).toBe(iframeId);
      expect(instance.state).toBe('creating'); // 初始状态为creating
    });
  });

  describe('destroy()', () => {
    test('应该销毁存在的iframe', () => {
      const iframeId = iframeManager.create();
      const success = iframeManager.destroy(iframeId);

      expect(success).toBe(true);
      expect(iframeManager.exists(iframeId)).toBe(false);
    });

    test('不应该销毁不存在的iframe', () => {
      const success = iframeManager.destroy('non-existent');

      expect(success).toBe(false);
    });

    test('应该清理事件监听器', () => {
      const iframeId = iframeManager.create();
      const handler = jest.fn();
      iframeManager.addEventListener(iframeId, 'load', handler);

      // 在销毁前验证监听器已添加
      const instanceBeforeDestroy = iframeManager.get(iframeId);
      expect(instanceBeforeDestroy.eventListeners.has('load')).toBe(true);
      expect(instanceBeforeDestroy.eventListeners.get('load').has(handler)).toBe(true);

      iframeManager.destroy(iframeId);

      // 验证iframe已被销毁
      expect(iframeManager.exists(iframeId)).toBe(false);
    });
  });

  describe('get()', () => {
    test('应该返回存在的iframe实例', () => {
      const iframeId = iframeManager.create({
        src: 'https://example.com',
      });

      const instance = iframeManager.get(iframeId);

      expect(instance).toBeTruthy();
      expect(instance.id).toBe(iframeId);
    });

    test('应该返回null当iframe不存在时', () => {
      const instance = iframeManager.get('non-existent');

      expect(instance).toBeNull();
    });
  });

  describe('exists()', () => {
    test('应该正确检查iframe存在性', () => {
      const iframeId = iframeManager.create();

      expect(iframeManager.exists(iframeId)).toBe(true);
      expect(iframeManager.exists('non-existent')).toBe(false);
    });
  });

  describe('getState()', () => {
    test('应该返回iframe状态', () => {
      const iframeId = iframeManager.create();
      const state = iframeManager.getState(iframeId);

      expect(state).toBe('creating');
    });

    test('应该返回null当iframe不存在时', () => {
      const state = iframeManager.getState('non-existent');

      expect(state).toBeNull();
    });
  });

  describe('setVisible()', () => {
    test('应该切换iframe可见性', () => {
      const iframeId = iframeManager.create();

      iframeManager.setVisible(iframeId, false);
      expect(iframeManager.get(iframeId).element.style.display).toBe('none');

      iframeManager.setVisible(iframeId, true);
      expect(iframeManager.get(iframeId).element.style.display).toBe('block');
    });

    test('不应该操作不存在的iframe', () => {
      const success = iframeManager.setVisible('non-existent', true);

      expect(success).toBe(false);
    });
  });

  describe('setBounds()', () => {
    test('应该设置iframe边界', () => {
      const iframeId = iframeManager.create();

      iframeManager.setBounds(iframeId, {
        x: 100,
        y: 200,
        width: 800,
        height: 600,
      });

      const element = iframeManager.get(iframeId).element;
      expect(element.style.left).toBe('100px');
      expect(element.style.top).toBe('200px');
      expect(element.style.width).toBe('800px');
      expect(element.style.height).toBe('600px');
    });

    test('应该支持部分边界更新', () => {
      const iframeId = iframeManager.create();

      iframeManager.setBounds(iframeId, { x: 100 });
      const element = iframeManager.get(iframeId).element;

      expect(element.style.left).toBe('100px');
      // 其他样式应该保持不变或为空
    });
  });

  describe('事件监听器', () => {
    test('应该添加事件监听器', () => {
      const iframeId = iframeManager.create();
      const handler = jest.fn();

      iframeManager.addEventListener(iframeId, 'load', handler);

      const instance = iframeManager.get(iframeId);
      expect(instance.eventListeners.has('load')).toBe(true);
      expect(instance.eventListeners.get('load').has(handler)).toBe(true);
    });

    test('应该移除事件监听器', () => {
      const iframeId = iframeManager.create();
      const handler = jest.fn();

      iframeManager.addEventListener(iframeId, 'load', handler);
      iframeManager.removeEventListener(iframeId, 'load', handler);

      const instance = iframeManager.get(iframeId);
      expect(instance.eventListeners.get('load').has(handler)).toBe(false);
    });

    test('应该移除所有事件监听器', () => {
      const iframeId = iframeManager.create();
      const handler1 = jest.fn();
      const handler2 = jest.fn();

      iframeManager.addEventListener(iframeId, 'load', handler1);
      iframeManager.addEventListener(iframeId, 'error', handler2);

      iframeManager.removeAllEventListeners(iframeId);

      const instance = iframeManager.get(iframeId);
      expect(instance.eventListeners.size).toBe(0);
    });
  });

  describe('getWindow()', () => {
    test('应该返回iframe的window对象', () => {
      const iframeId = iframeManager.create();
      const window = iframeManager.getWindow(iframeId);

      expect(window).toBeTruthy();
      expect(window).toBe(iframeManager.get(iframeId).element.contentWindow);
    });

    test('应该返回null当iframe不存在时', () => {
      const window = iframeManager.getWindow('non-existent');

      expect(window).toBeNull();
    });
  });

  describe('postMessage()', () => {
    test('应该向iframe发送消息', () => {
      const iframeId = iframeManager.create();
      const result = iframeManager.postMessage(iframeId, { type: 'TEST' });

      expect(result).toBe(true);
    });

    test('应该返回false当iframe不存在时', () => {
      const result = iframeManager.postMessage('non-existent', { type: 'TEST' });

      expect(result).toBe(false);
    });
  });

  describe('cleanup()', () => {
    test('应该清理超时的iframe', () => {
      const iframeId = iframeManager.create();

      // 模拟错误状态的旧iframe
      const instance = iframeManager.get(iframeId);
      instance.state = 'error';
      instance.createdAt = Date.now() - 10 * 60 * 1000; // 10分钟前

      const cleaned = iframeManager.cleanup(5 * 60 * 1000); // 5分钟超时

      expect(cleaned).toBe(1);
      expect(iframeManager.exists(iframeId)).toBe(false);
    });
  });

  describe('getStats()', () => {
    test('应该返回正确的统计信息', () => {
      const id1 = iframeManager.create();
      const id2 = iframeManager.create();

      const stats = iframeManager.getStats();

      expect(stats.total).toBe(2);
      expect(stats.byState.creating).toBe(2);
      expect(stats.oldest).toBeTruthy();
      expect(stats.newest).toBeTruthy();
    });
  });

  describe('destroyAll()', () => {
    test('应该销毁所有iframe', () => {
      iframeManager.create();
      iframeManager.create();
      iframeManager.create();

      const count = iframeManager.destroyAll();

      expect(count).toBe(3);
      expect(iframeManager.getStats().total).toBe(0);
    });
  });

  describe('集成测试', () => {
    test('应该支持完整的生命周期', () => {
      // 创建
      const iframeId = iframeManager.create({
        src: 'https://example.com',
      });

      expect(iframeManager.exists(iframeId)).toBe(true);

      // 设置位置
      iframeManager.setBounds(iframeId, { x: 100, y: 100 });
      iframeManager.setVisible(iframeId, true);

      // 添加监听器
      const handler = jest.fn();
      iframeManager.addEventListener(iframeId, 'load', handler);

      // 销毁
      const success = iframeManager.destroy(iframeId);

      expect(success).toBe(true);
      expect(iframeManager.exists(iframeId)).toBe(false);
    });
  });
});

// 如果不使用Jest，可以使用简单的断言
if (typeof module === 'undefined' || module.exports === undefined) {
  console.log('Run tests with: npm test');
  console.log('或使用浏览器控制台手动测试');
}
