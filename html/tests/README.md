# 测试目录

本目录包含所有测试文件，用于验证iframe管理器的功能和正确性。

## 文件列表

### iframe-manager.test.js

iframe管理器的完整测试套件，包含：

- ✅ 20+ 个单元测试
- ✅ 集成测试
- ✅ 模拟DOM环境测试
- ✅ 覆盖所有主要功能

## 运行测试

### 使用Jest（推荐）

```bash
# 安装依赖
npm install --save-dev jest jsdom

# 运行测试
npm test

# 或直接运行
npx jest
```

### 在浏览器中运行

也可以在浏览器中打开测试文件进行调试：

```html
<!-- 在HTML中引入 -->
<script src="../src/logic/iframe-manager.js"></script>
<script src="iframe-manager.test.js"></script>
```

## 测试覆盖的功能

### 创建和销毁

- ✅ 创建基本iframe
- ✅ 使用默认配置
- ✅ 自定义配置
- ✅ 销毁存在的iframe
- ✅ 销毁不存在的iframe
- ✅ 清理事件监听器

### 状态管理

- ✅ 检查iframe存在性
- ✅ 获取iframe状态
- ✅ 获取iframe实例

### 窗口控制

- ✅ 设置iframe边界
- ✅ 部分边界更新
- ✅ 切换可见性

### 事件系统

- ✅ 添加事件监听器
- ✅ 移除事件监听器
- ✅ 移除所有事件监听器

### 通信

- ✅ 获取iframe的window对象
- ✅ 向iframe发送消息

### 清理和统计

- ✅ 清理超时iframe
- ✅ 获取统计信息
- ✅ 销毁所有iframe

### 集成测试

- ✅ 完整的生命周期测试

## 测试结构

每个测试套件使用以下模式：

```javascript
describe('功能名称', () => {
  let iframeManager;

  beforeEach(() => {
    // 初始化测试环境
    iframeManager = new window.IframeManager();
  });

  afterEach(() => {
    // 清理测试环境
    iframeManager.destroyAll();
  });

  test('测试用例描述', () => {
    // 测试逻辑
  });
});
```

## 添加新测试

如果要添加新的测试用例，请遵循以下指南：

1. 使用描述性的测试名称
2. 每个测试应该是独立的
3. 在 `beforeEach` 中初始化
4. 在 `afterEach` 中清理
5. 使用有意义的断言

示例：

```javascript
describe('新功能', () => {
  test('应该执行特定操作', () => {
    // Arrange - 准备测试数据
    const expected = 'some value';

    // Act - 执行操作
    const result = iframeManager.someMethod();

    // Assert - 验证结果
    expect(result).toBe(expected);
  });
});
```

## 持续集成

可以在CI/CD流水线中自动运行测试：

```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '16'
      - run: npm install
      - run: npm test
```

## 测试工具

测试使用以下工具：

- **Jest** - 测试框架
- **jsdom** - DOM模拟
- **expect** - 断言库

## 注意事项

1. 测试使用JSDOM模拟浏览器环境
2. 某些浏览器特定功能可能需要额外配置
3. 异步测试需要使用async/await或done回调
4. 确保每个测试都清理了资源

## 报告问题

如果发现测试失败或bug，请：

1. 查看失败的测试详情
2. 检查是否有相关的issue
3. 提供复现步骤
4. 提交包含测试用例的PR
