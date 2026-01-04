# 🧪 iframe-manager 测试快速启动指南

## 🚀 快速启动

### 方式一：使用启动脚本（推荐）

```bash
cd /home/cp1919/project/web-vision/html/tests
./start-tests.sh
```

然后在浏览器中打开：
```
http://localhost:8080/tests/run-tests.html
```

### 方式二：手动启动

```bash
# 1. 启动HTTP服务器
cd /home/cp1919/project/web-vision/html
python3 -m http.server 8080

# 2. 在新终端运行单元测试
cd /home/cp1919/project/web-vision/html/tests
npm test
```

## 📋 测试方式

### 1. 浏览器可视化测试

打开浏览器访问：
```
http://localhost:8080/tests/run-tests.html
```

**功能：**
- ✅ 交互式测试界面
- ✅ 实时统计信息
- ✅ 可视化测试结果
- ✅ 控制台输出
- ✅ 分组测试

### 0. 浏览器环境验证（可选）

如果浏览器测试出现问题，可以先访问验证页面：
```
http://localhost:8080/tests/test-browser.html
```

这会检查：
- ✅ IframeManager是否正确加载
- ✅ 测试文件是否可以执行
- ✅ 基本功能是否正常工作

### 2. 命令行单元测试

```bash
cd /home/cp1919/project/web-vision/html/tests
npm test
```

**功能：**
- ✅ 27个单元测试
- ✅ 完整功能覆盖
- ✅ 快速执行
- ✅ 详细报告

### 3. 代码覆盖率测试

```bash
cd /home/cp1919/project/web-vision/html/tests
npm run test:coverage
```

**输出：**
- 终端覆盖率报告
- HTML详细报告（`coverage/lcov-report/index.html`）

### 4. 监视模式

```bash
cd /home/cp1919/project/web-vision/html/tests
npm run test:watch
```

文件修改时自动重新运行测试。

## 📊 测试结果示例

### 浏览器测试界面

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
│  ...                                    │
└─────────────────────────────────────────┘
```

### 命令行测试输出

```bash
Test Suites: 1 passed, 1 total
Tests:       27 passed, 27 total
Snapshots:   0 total
Time:        1.864 s
```

## 🎯 测试覆盖的功能

### ✅ 已测试的功能

- [x] **iframe创建** - 基础创建、自定义配置、回调处理
- [x] **iframe销毁** - 单个销毁、批量销毁、清理资源
- [x] **状态管理** - 状态跟踪、状态查询、状态验证
- [x] **窗口控制** - 位置设置、大小调整、可见性切换
- [x] **事件系统** - 事件监听、事件移除、事件清理
- [x] **跨域通信** - postMessage、消息接收
- [x] **内存管理** - 自动清理、超时处理
- [x] **统计信息** - 数据收集、状态统计

## 📁 文件结构

```
tests/
├── run-tests.html          # 浏览器测试运行器
├── iframe-manager.test.js  # 单元测试套件
├── start-tests.sh          # 快速启动脚本
├── package.json            # 测试配置和依赖
├── README.md               # 详细文档
└── QUICKSTART.md           # 本文件

src/logic/
└── iframe-manager.js       # 被测试的源代码
```

## 🔧 故障排除

### Q: 端口8080已被占用

```bash
# 查找占用进程
lsof -i :8080

# 杀死进程
pkill -f 'http.server'

# 或使用其他端口
python3 -m http.server 8081
```

### Q: npm test 失败

```bash
# 重新安装依赖
rm -rf node_modules package-lock.json
npm install

# 运行测试
npm test
```

### Q: 浏览器测试无法加载

```bash
# 检查文件是否存在
curl http://localhost:8080/tests/run-tests.html

# 检查控制台错误
# 1. 打开浏览器开发者工具
# 2. 查看Console标签
# 3. 检查网络请求是否成功
```

## 📚 相关链接

- **Jest文档**: https://jestjs.io/docs/getting-started
- **JSDOM文档**: https://github.com/jsdom/jsdom
- **iframe安全**: https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images

## 🤝 贡献

欢迎提交新的测试用例！

1. 在 `iframe-manager.test.js` 中添加测试
2. 运行 `npm test` 验证通过
3. 提交PR

## 📝 更新日志

### v1.0.0
- ✅ 27个单元测试全部通过
- ✅ 浏览器可视化测试运行器
- ✅ 代码覆盖率报告
- ✅ 完整的文档和快速启动指南
