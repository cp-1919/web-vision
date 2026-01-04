#!/bin/bash

# iframe-manager 测试启动脚本

echo "🚀 启动 iframe-manager 测试服务器..."
echo ""

# 检查当前目录
if [ ! -f "package.json" ]; then
    echo "❌ 错误：请在 tests 目录下运行此脚本"
    exit 1
fi

# 检查HTTP服务器是否已运行
if lsof -Pi :8080 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "✅ HTTP服务器已在端口8080上运行"
else
    echo "📡 启动HTTP服务器（端口8080）..."
    cd /home/cp1919/project/web-vision/html
    python3 -m http.server 8080 > /dev/null 2>&1 &
    sleep 2
    echo "✅ HTTP服务器已启动"
fi

echo ""
echo "🌐 测试访问地址："
echo ""
echo "  浏览器测试运行器:"
echo "    http://localhost:8080/tests/run-tests.html"
echo ""
echo "  命令行测试:"
echo "    npm test"
echo ""
echo "  单元测试文件:"
echo "    http://localhost:8080/tests/iframe-manager.test.js"
echo ""
echo "  源代码:"
echo "    http://localhost:8080/src/logic/iframe-manager.js"
echo ""
echo "📋 测试说明:"
echo "    http://localhost:8080/tests/README.md"
echo ""
echo "⏹️  停止服务器: pkill -f 'http.server'"
echo ""
echo "按 Ctrl+C 退出..."
echo ""

# 保持脚本运行
wait
