#!/usr/bin/env node
// ASC Studio CLI 入口 — 通过 npx asc-studio 启动本地开发工具服务器
// 依赖 Next.js standalone 输出模式，不需要在用户机器上安装额外依赖

const { execSync, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// ─── 路径定义 ─────────────────────────────────────────────────────────────────
// __dirname 指向 bin/ 目录，向上一层即项目根目录
const projectRoot = path.join(__dirname, '..');

// Next.js standalone 构建的输出目录（next build 后生成）
const standaloneDir = path.join(projectRoot, '.next', 'standalone');

// standalone 模式的启动入口文件
const serverFile = path.join(standaloneDir, 'server.js');

// ─── 命令行参数解析 ────────────────────────────────────────────────────────────
// 支持 --port=3000 和 --host=127.0.0.1 两种参数格式
const args = process.argv.slice(2);
const portArg = args.find(a => a.startsWith('--port='));
const hostArg = args.find(a => a.startsWith('--host='));

// 优先级：CLI 参数 > 环境变量 > 默认值
const PORT = portArg ? portArg.split('=')[1] : (process.env.PORT || '3000');
const HOST = hostArg ? hostArg.split('=')[1] : (process.env.HOST || '127.0.0.1');

// ─── 构建检测 ─────────────────────────────────────────────────────────────────
// 如果 standalone server.js 不存在，说明还没有执行过 next build
// 自动触发构建，避免用户手动操作
if (!fs.existsSync(serverFile)) {
  console.log('\n  ASC Studio: 首次运行，正在构建应用（约需 30-60 秒）...\n');
  try {
    // 在项目根目录执行 npm run build，stdio: 'inherit' 让构建日志实时显示
    execSync('npm run build', { cwd: projectRoot, stdio: 'inherit' });
  } catch (err) {
    // 构建失败时给出明确的错误提示并退出
    console.error('\n  构建失败，请检查以上错误信息后重试。\n');
    process.exit(1);
  }
}

// ─── 启动服务器 ───────────────────────────────────────────────────────────────
console.log(`\n  ASC Studio 已就绪，访问地址：http://${HOST}:${PORT}\n`);

// 使用 spawn 启动 standalone server，而非 execSync
// 原因：spawn 是非阻塞的，可以监听子进程事件并转发信号
const server = spawn('node', [serverFile], {
  // standalone 模式要求 cwd 必须是 standaloneDir
  // Next.js 在 standalone 目录内查找静态资源和页面文件
  cwd: standaloneDir,

  // 继承父进程的 stdio，让服务器日志直接输出到终端
  stdio: 'inherit',

  // 传递端口和主机配置给 Next.js server
  // HOSTNAME 是 Next.js standalone server 识别的环境变量
  env: { ...process.env, PORT, HOSTNAME: HOST },
});

// ─── 信号处理 ─────────────────────────────────────────────────────────────────
// 捕获 Ctrl+C (SIGINT) 和 kill 命令 (SIGTERM)，确保子进程也能正常关闭
// 避免出现"端口已占用"的僵尸进程问题
process.on('SIGINT', () => {
  server.kill('SIGINT');
  process.exit(0);
});

process.on('SIGTERM', () => {
  server.kill('SIGTERM');
  process.exit(0);
});

// 子进程退出时，父进程同步退出，透传退出码
server.on('exit', (code) => process.exit(code || 0));
