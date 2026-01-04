/**
 * iframe-manager 浏览器测试套件
 * 专为浏览器环境设计的测试，使用ES6模块语法
 */

// 使用立即执行函数表达式避免全局变量污染
(function() {
  // 内部测试存储
  let _tests = [];

  // 测试管理变量（全局于这个IIFE）
  let currentIframeManager = null;

  // 将currentIframeManager也暴露到window，供测试函数使用
  window.getCurrentIframeManager = function() {
    return currentIframeManager;
  };

  window.setCurrentIframeManager = function(manager) {
    currentIframeManager = manager;
  };

  // 测试函数
  window.test = function(name, fn) {
    _tests.push({ name, fn });
  };

  // expect函数
  window.expect = function(actual) {
    return {
      toBe: (expected) => {
        if (actual !== expected) {
          throw new Error(`Expected ${expected} but got ${actual}`);
        }
      },
      toEqual: (expected) => {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
          throw new Error(`Expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
        }
      },
      toBeTruthy: () => {
        if (!actual) {
          throw new Error(`Expected truthy value but got ${actual}`);
        }
      },
      toBeFalsy: () => {
        if (actual) {
          throw new Error(`Expected falsy value but got ${actual}`);
        }
      },
      toBeNull: () => {
        if (actual !== null) {
          throw new Error(`Expected null but got ${actual}`);
        }
      },
      toBeDefined: () => {
        if (actual === undefined) {
          throw new Error(`Expected defined value but got undefined`);
        }
      },
      toMatch: (regex) => {
        if (!regex.test(actual)) {
          throw new Error(`Expected ${actual} to match ${regex}`);
        }
      }
    };
  };

  // describe函数
  window.describe = function(name, fn) {
    console.log(`\n📋 ${name}`);
    fn();
  };

  // 模拟Jest的beforeEach和afterEach
  let beforeEachFn = () => {};
  let afterEachFn = () => {};

  window.beforeEach = function(fn) {
    beforeEachFn = fn;
  };

  window.afterEach = function(fn) {
    afterEachFn = fn;
  };

  // 将beforeEachFn和afterEachFn也暴露到window，供run-tests.html使用
  window.getBeforeEachFn = function() {
    return beforeEachFn;
  };

  window.getAfterEachFn = function() {
    return afterEachFn;
  };

  // 加载并执行测试文件
  window.loadTestFile = async function() {
    try {
      // 等待DOM加载完成
      await new Promise(resolve => {
        if (document.readyState === 'complete' || document.readyState === 'interactive') {
          resolve();
        } else {
          document.addEventListener('DOMContentLoaded', resolve);
        }
      });

      // 等待iframe-manager.js加载
      if (typeof window.IframeManager === 'undefined') {
        throw new Error('IframeManager is not loaded. Please include iframe-manager.js first.');
      }

      console.log('✅ IframeManager已加载');

      // 加载并执行测试代码
      await runTests();

      return _tests;
    } catch (error) {
      console.error('加载测试文件失败:', error);
      return [];
    }
  };

  // 运行测试的辅助函数
  async function runTests() {
    // 开始测试套件
    describe('IframeManager', () => {
      beforeEach(() => {
        // 每个测试前创建新的管理器实例
        try {
          console.log('  🔧 beforeEach: 开始创建IframeManager实例');
          console.log('    - window.IframeManager类型:', typeof window.IframeManager);
          const IframeManagerClass = window.IframeManager;
          const manager = new IframeManagerClass();
          currentIframeManager = manager;
          window.setCurrentIframeManager(manager);
          console.log('  ✅ beforeEach: IframeManager实例已创建');
        } catch (error) {
          console.error('  ❌ beforeEach: Error creating IframeManager:', error);
          throw error;
        }
      });

      afterEach(() => {
        // 每个测试后清理
        try {
          const manager = window.getCurrentIframeManager();
          if (manager) {
            manager.destroyAll();
            currentIframeManager = null;
            window.setCurrentIframeManager(null);
          }
        } catch (error) {
          console.error('Error in afterEach:', error);
        }
      });

      describe('create()', () => {
        test('应该创建基本的iframe', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create({
            src: 'https://example.com',
          });

          expect(iframeId).toMatch(/^iframe_\d+$/);
          expect(manager.exists(iframeId)).toBe(true);
        });

        test('应该使用默认配置创建iframe', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create();

          const instance = manager.get(iframeId);
          expect(instance).toBeTruthy();
          expect(instance.src).toBe('');
          expect(instance.sandbox).toBe('allow-scripts allow-same-origin');
          expect(instance.state).toBe('creating');
        });

        test('应该支持自定义配置', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create({
            src: 'https://test.com',
            sandbox: 'allow-scripts',
            name: 'test-iframe',
          });

          const instance = manager.get(iframeId);
          expect(instance.src).toBe('https://test.com');
          expect(instance.sandbox).toBe('allow-scripts');
          expect(instance.name).toBe('test-iframe');
        });
      });

      describe('destroy()', () => {
        test('应该销毁存在的iframe', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create();
          const success = manager.destroy(iframeId);

          expect(success).toBe(true);
          expect(manager.exists(iframeId)).toBe(false);
        });

        test('不应该销毁不存在的iframe', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const success = manager.destroy('non-existent');

          expect(success).toBe(false);
        });

        test('应该清理事件监听器', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create();
          const handler = () => {};

          manager.addEventListener(iframeId, 'load', handler);

          // 在销毁前验证监听器已添加
          const instanceBeforeDestroy = manager.get(iframeId);
          expect(instanceBeforeDestroy.eventListeners.has('load')).toBe(true);
          expect(instanceBeforeDestroy.eventListeners.get('load').has(handler)).toBe(true);

          manager.destroy(iframeId);

          // 验证iframe已被销毁
          expect(manager.exists(iframeId)).toBe(false);
        });
      });

      describe('get()', () => {
        test('应该返回存在的iframe实例', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create({
            src: 'https://example.com',
          });

          const instance = manager.get(iframeId);

          expect(instance).toBeTruthy();
          expect(instance.id).toBe(iframeId);
        });

        test('应该返回null当iframe不存在时', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const instance = manager.get('non-existent');

          expect(instance).toBeNull();
        });
      });

      describe('exists()', () => {
        test('应该正确检查iframe存在性', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create();

          expect(manager.exists(iframeId)).toBe(true);
          expect(manager.exists('non-existent')).toBe(false);
        });
      });

      describe('getState()', () => {
        test('应该返回iframe状态', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create();
          const state = manager.getState(iframeId);

          expect(state).toBe('creating');
        });

        test('应该返回null当iframe不存在时', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const state = manager.getState('non-existent');

          expect(state).toBeNull();
        });
      });

      describe('setVisible()', () => {
        test('应该切换iframe可见性', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create();

          manager.setVisible(iframeId, false);
          expect(manager.get(iframeId).element.style.display).toBe('none');

          manager.setVisible(iframeId, true);
          expect(manager.get(iframeId).element.style.display).toBe('block');
        });

        test('不应该操作不存在的iframe', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const success = manager.setVisible('non-existent', true);

          expect(success).toBe(false);
        });
      });

      describe('setBounds()', () => {
        test('应该设置iframe边界', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create();

          manager.setBounds(iframeId, {
            x: 100,
            y: 200,
            width: 800,
            height: 600,
          });

          const element = manager.get(iframeId).element;
          expect(element.style.left).toBe('100px');
          expect(element.style.top).toBe('200px');
          expect(element.style.width).toBe('800px');
          expect(element.style.height).toBe('600px');
        });

        test('应该支持部分边界更新', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create();

          manager.setBounds(iframeId, { x: 100 });
          const element = manager.get(iframeId).element;

          expect(element.style.left).toBe('100px');
        });
      });

      describe('事件监听器', () => {
        test('应该添加事件监听器', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create();
          const handler = () => {};

          manager.addEventListener(iframeId, 'load', handler);

          const instance = manager.get(iframeId);
          expect(instance.eventListeners.has('load')).toBe(true);
          expect(instance.eventListeners.get('load').has(handler)).toBe(true);
        });

        test('应该移除事件监听器', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create();
          const handler = () => {};

          manager.addEventListener(iframeId, 'load', handler);
          manager.removeEventListener(iframeId, 'load', handler);

          const instance = manager.get(iframeId);
          expect(instance.eventListeners.get('load').has(handler)).toBe(false);
        });

        test('应该移除所有事件监听器', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create();
          const handler1 = () => {};
          const handler2 = () => {};

          manager.addEventListener(iframeId, 'load', handler1);
          manager.addEventListener(iframeId, 'error', handler2);

          manager.removeAllEventListeners(iframeId);

          const instance = manager.get(iframeId);
          expect(instance.eventListeners.size).toBe(0);
        });
      });

      describe('getWindow()', () => {
        test('应该返回iframe的window对象', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create();
          const win = manager.getWindow(iframeId);

          expect(win).toBeTruthy();
          expect(win).toBe(manager.get(iframeId).element.contentWindow);
        });

        test('应该返回null当iframe不存在时', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const win = manager.getWindow('non-existent');

          expect(win).toBeNull();
        });
      });

      describe('postMessage()', () => {
        test('应该向iframe发送消息', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create();
          const result = manager.postMessage(iframeId, { type: 'TEST' });

          expect(result).toBe(true);
        });

        test('应该返回false当iframe不存在时', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const result = manager.postMessage('non-existent', { type: 'TEST' });

          expect(result).toBe(false);
        });
      });

      describe('cleanup()', () => {
        test('应该清理超时的iframe', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const iframeId = manager.create();

          // 模拟错误状态的旧iframe
          const instance = manager.get(iframeId);
          instance.state = 'error';
          instance.createdAt = Date.now() - 10 * 60 * 1000; // 10分钟前

          const cleaned = manager.cleanup(5 * 60 * 1000); // 5分钟超时

          expect(cleaned).toBe(1);
          expect(manager.exists(iframeId)).toBe(false);
        });
      });

      describe('getStats()', () => {
        test('应该返回正确的统计信息', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          const id1 = manager.create();
          const id2 = manager.create();

          const stats = manager.getStats();

          expect(stats.total).toBe(2);
          expect(stats.byState.creating).toBe(2);
          expect(stats.oldest).toBeTruthy();
          expect(stats.newest).toBeTruthy();
        });
      });

      describe('destroyAll()', () => {
        test('应该销毁所有iframe', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          manager.create();
          manager.create();
          manager.create();

          const count = manager.destroyAll();

          expect(count).toBe(3);
          expect(manager.getStats().total).toBe(0);
        });
      });

      describe('集成测试', () => {
        test('应该支持完整的生命周期', () => {
          const manager = window.getCurrentIframeManager();
          if (!manager) {
            throw new Error('IframeManager not initialized');
          }
          // 创建
          const iframeId = manager.create({
            src: 'https://example.com',
          });

          expect(manager.exists(iframeId)).toBe(true);

          // 设置位置
          manager.setBounds(iframeId, { x: 100, y: 100 });
          manager.setVisible(iframeId, true);

          // 添加监听器
          const handler = () => {};
          manager.addEventListener(iframeId, 'load', handler);

          // 销毁
          const success = manager.destroy(iframeId);

          expect(success).toBe(true);
          expect(manager.exists(iframeId)).toBe(false);
        });
      });
    });
  }
})();
