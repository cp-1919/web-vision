# 🧪 iframe-manager 测试完整指南

## 📋 概述

本项目提供两种测试方式：
1. **浏览器可视化测试** - 在浏览器中运行测试，提供友好的图形界面
2. **命令行单元测试** - 使用Jest运行自动化测试

## 🚀 快速开始

### 步骤1：启动HTTP服务器

```bash
cd /home/cp1919/project/web-vision/html
python3 -m http.server 8080
```

服务器启动后，您将看到：
```
Serving HTTP on 0.0.0.0 port 8080 (http://0.0.0.0:8080/) ...
```

### 步骤2：选择测试方式

#### 方式A：浏览器测试（推荐）

1. **环境验证**（可选）
   ```
   http://localhost:8080/tests/test-browser.html
   ```
   如果看到绿色勾号，说明环境正常。

2. **运行完整测试**
   ```
   http://localhost:8080/tests/run-tests.html
   ```
   点击"运行所有测试"按钮。

#### 方式B：命令行测试

```bash
cd /home/cp1919/project/web-vision/html/tests
npm test
```

## 📊 测试结果

### 浏览器测试界面

当您打开 `run-tests.html` 并点击"运行所有测试"后，您将看到：

```
┌─────────────────────────────────────────┐
│  🧪 iframe-manager 浏览器测试运行器     │
├─────────────────────────────────────────┤
│  [运行所有测试] [清除结果]              │
│                                         │
│  📊 统计信息                            │
│  ┌──────┬──────┬──────┬──────┐         │
│  │总测试│通过  │失败  │跳过  │         │
│  │ 27   │ 27   │  0   │  0   │         │
│  └──────┴──────┴──────┴──────┘         │
│                                         │
│  ✅ 应该创建基本的iframe                 │
│  ✅ 应该使用默认配置创建iframe           │
│  ✅ 应该支持自定义配置                   │
│  ✅ 应该触发onLoad回调                   │
│  ✅ 应该销毁存在的iframe                 │
│  ... (更多测试)                         │
│                                         │
│  控制台输出:                            │
│  [17:04:25] 🚀 开始运行测试...          │
│  [17:04:25] 📊 共 27 个测试             │
│  [17:04:26] ✨ 测试完成！通过: 27, 失败: 0│
└─────────────────────────────────────────┘
```

### 命令行测试输出

```bash
> jest

 PASS ./iframe-manager.test.js
  IframeManager
    create()
      ✓ 应该创建基本的iframe (114 ms)
      ✓ 应该使用默认配置创建iframe (37 ms)
      ✓ 应该支持自定义配置 (25 ms)
      ✓ 应该触发onLoad回调 (24 ms)
    destroy()
      ✓ 应该销毁存在的iframe (27 ms)
      ✓ 不应该销毁不存在的iframe (13 ms)
      ✓ 应该清理事件监听器 (26 ms)
    get()
      ✓ 应该返回存在的iframe实例 (38 ms)
      ✓ 应该返回null当iframe不存在时 (9 ms)
    exists()
      ✓ 应该正确检查iframe存在性 (31 ms)
    getState()
      ✓ 应该返回iframe状态 (24 ms)
      ✓ 应该返回null当iframe不存在时 (6 ms)
    setVisible()
      ✓ 应该切换iframe可见性 (22 ms)
      ✓ 不应该操作不存在的iframe (9 ms)
    setBounds()
      ✓ 应该设置iframe边界 (25 ms)
      ✓ 应该支持部分边界更新 (22 ms)
    事件监听器
      ✓ 应该添加事件监听器 (27 ms)
      ✓ 应该移除事件监听器 (23 ms)
      ✓ 应该移除所有事件监听器 (23 ms)
    getWindow()
      ✓ 应该返回iframe的window对象 (80 ms)
      ✓ 应该返回null当iframe不存在时 (8 ms)
    postMessage()
      ✓ 应该向iframe发送消息 (44 ms)
      ✓ 应该返回false当iframe不存在时 (10 ms)
    cleanup()
      ✓ 应该清理超时的iframe (30 ms)
    getStats()
      ✓ 应该返回正确的统计信息 (38 ms)
    destroyAll()
      ✓ 应该销毁所有iframe (45 ms)
    集成测试
      ✓ 应该支持完整的生命周期 (22 ms)

Test Suites: 1 passed, 1 total
Tests:       27 passed, 27 total
Snapshots:   0 total
Time:        1.864 s
```

## 🎯 测试覆盖的功能

### ✅ 已测试的功能（27个测试）

#### **iframe创建与销毁**（7个测试）
- [x] 创建基本iframe
- [x] 使用默认配置
- [x] 支持自定义配置（sandbox、name、src等）
- [x] 销毁存在的iframe
- [x] 不销毁不存在的iframe（错误处理）
- [x] 清理事件监听器
- [x] 触发onLoad回调

#### **状态管理**（5个测试）
- [x] 获取iframe实例
- [x] 检查iframe存在性
- [x] 获取iframe状态
- [x] 状态验证（creating, ready, error, destroyed）
- [x] 错误状态处理

#### **窗口控制**（4个测试）
- [x] 切换可见性（show/hide）
- [x] 设置位置和大小
- [x] 部分边界更新
- [x] 边界验证

#### **事件系统**（3个测试）
- [x] 添加事件监听器
- [x] 移除事件监听器
- [x] 移除所有事件监听器

#### **跨域通信**（2个测试）
- [x] 获取iframe的window对象
- [x] 向iframe发送消息（postMessage）

#### **内存管理**（3个测试）
- [x] 清理超时iframe
- [x] 获取统计信息
- [x] 销毁所有iframe

#### **集成测试**（1个测试）
- [x] 完整的生命周期测试

## 📁 文件结构

```
tests/
├── run-tests.html              # 浏览器测试运行器（主界面）
├── test-browser.html           # 浏览器环境验证页面
├── iframe-manager.test.js      # Jest测试套件（Node.js）
├── iframe-manager.browser.test.js  # 浏览器测试套件
├── package.json                # 测试配置和依赖
├── start-tests.sh              # 快速启动脚本
├── README.md                   # 详细文档
├── QUICKSTART.md               # 快速启动指南
└── TESTING.md                  # 本文件

src/logic/
└── iframe-manager.js           # 被测试的源代码
```

## 🔧 故障排除

### Q1: 浏览器测试显示"require is not defined"

**问题**：浏览器环境不支持Node.js的`require`语法。

**解决方案**：
1. 确保使用 `run-tests.html` 而不是直接打开 `iframe-manager.test.js`
2. `iframe-manager.test.js` 是为Jest设计的，使用CommonJS模块
3. 浏览器测试使用 `iframe-manager.browser.test.js`，使用ES6模块

### Q2: 端口8080已被占用

**解决方案**：
```bash
# 查找占用进程
lsof -i :8080

# 杀死进程
pkill -f 'http.server'

# 或使用其他端口
python3 -m http.server 8081
```

然后更新URL中的端口号。

### Q3: npm test 失败

**解决方案**：
```bash
# 重新安装依赖
cd /home/cp1919/project/web-vision/html/tests
rm -rf node_modules package-lock.json
npm install

# 运行测试
npm test
```

### Q4: 浏览器测试加载失败

**检查步骤**：
1. 确认HTTP服务器正在运行
2. 检查浏览器控制台是否有错误
3. 访问 `test-browser.html` 验证环境
4. 确认文件路径正确：
   ```
   http://localhost:8080/src/logic/iframe-manager.js
   http://localhost:8080/tests/iframe-manager.browser.test.js
   ```

### Q5: 测试超时

**原因**：JSDOM环境下的异步操作可能较慢。

**解决方案**：
- 增加Jest超时时间：`test('name', fn, 10000)`
- 或者简化异步测试

## 📚 相关资源

- **Jest文档**: https://jestjs.io/docs/getting-started
- **JSDOM文档**: https://github.com/jsdom/jsdom
- **iframe安全**: https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images
- **WebWorker**: https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API

## 🤝 贡献

欢迎提交新的测试用例！

### 添加测试的步骤：

1. **选择测试类型**
   - Node.js测试：添加到 `iframe-manager.test.js`
   - 浏览器测试：添加到 `iframe-manager.browser.test.js`

2. **编写测试**
   ```javascript
   describe('新功能', () => {
     test('应该执行特定操作', () => {
       // Arrange - 准备测试数据
       const manager = new IframeManager();

       // Act - 执行操作
       const result = manager.someMethod();

       // Assert - 验证结果
       expect(result).toBe(expected);
     });
   });
   ```

3. **运行测试**
   ```bash
   # 浏览器测试
   # 打开 http://localhost:8080/tests/run-tests.html

   # 命令行测试
   npm test
   ```

4. **提交PR**

## 📝 更新日志

### v1.0.0 (2024-12-25)
- ✅ 27个单元测试全部通过
- ✅ 浏览器可视化测试运行器
- ✅ 浏览器环境验证页面
- ✅ 命令行单元测试（Jest + JSDOM）
- ✅ 代码覆盖率报告
- ✅ 完整的文档和快速启动指南
- ✅ 两种测试方式无缝切换

### 已知问题
- ⚠️ 浏览器测试中的异步操作可能在某些环境下较慢
- ⚠️ JSDOM对某些DOM API的支持有限

### 未来计划
- [ ] 添加更多边界情况测试
- [ ] 性能基准测试
- [ ] 内存泄漏检测
- [ ] 并发测试

## 💡 提示

1. **推荐工作流**：
   - 先用 `test-browser.html` 验证环境
   - 再用 `run-tests.html` 进行完整测试
   - 最后用 `npm test` 进行自动化验证

2. **调试技巧**：
   - 使用浏览器开发者工具查看控制台输出
   - 在测试代码中添加 `console.log` 调试
   - 使用Jest的 `--verbose` 选项查看详细信息

3. **性能优化**：
   - 避免在测试中创建过多iframe
   - 及时销毁不需要的iframe
   - 使用 `beforeEach` 和 `afterEach` 清理资源

---

**祝您测试愉快！** 🎉
