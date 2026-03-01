# ═══════════════════════════════════════════════════════════════════════════════
# ASC Studio — 多阶段 Docker 构建
# 策略：构建与运行环境分离，最终镜像只保留运行时必需文件
# 基础镜像选用 node:20-alpine（Alpine Linux），体积约 180MB，远小于 debian 的 900MB
# ═══════════════════════════════════════════════════════════════════════════════

# ───────────────────────────────────────────────────────────────────────────────
# 阶段 1：deps — 安装生产依赖
# 目标：利用 Docker 层缓存，只在 package.json 变化时重新安装依赖
# ───────────────────────────────────────────────────────────────────────────────
FROM node:20-alpine AS deps

# 安装 libc6-compat：Alpine 使用 musl libc，部分 npm 原生模块需要此兼容层
RUN apk add --no-cache libc6-compat

WORKDIR /app

# 全局安装 pnpm（版本锁定保证构建可重现）
# 使用 corepack 是更推荐的方式，但直接 npm install 更通用
RUN npm install -g pnpm@9

# 只复制包管理相关文件，利用 Docker 构建缓存
# 若 package.json / pnpm-lock.yaml 未变，此层直接使用缓存，跳过耗时的 pnpm install
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# 安装所有依赖（包括 devDependencies，构建阶段需要 TypeScript、ESLint 等）
# --frozen-lockfile：严格按 lockfile 安装，防止版本漂移（CI 最佳实践）
RUN pnpm install --frozen-lockfile


# ───────────────────────────────────────────────────────────────────────────────
# 阶段 2：builder — 构建 Next.js 应用
# 目标：生成 .next/standalone 目录（自包含的 Node.js 服务器）
# ───────────────────────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# 全局安装 pnpm（builder 阶段独立安装，不依赖 deps 阶段的全局环境）
RUN npm install -g pnpm@9

# 从 deps 阶段复制已安装的 node_modules，避免重复安装
COPY --from=deps /app/node_modules ./node_modules

# 复制全部源码（.dockerignore 负责排除 node_modules、.next、.git 等无用目录）
COPY . .

# 设置构建时环境变量
# NEXT_TELEMETRY_DISABLED=1：禁用 Next.js 遥测上报，加速构建并保护隐私
ENV NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=production

# 执行 Next.js 构建
# 构建完成后会生成：
#   .next/standalone/   — 自包含服务器（含所有依赖的精简副本）
#   .next/static/       — 静态资源（CSS、JS chunk）
#   public/             — 原始静态文件
# 注意：需要 next.config.ts 中配置 output: 'standalone'，否则不会生成 standalone 目录
RUN pnpm run build


# ───────────────────────────────────────────────────────────────────────────────
# 阶段 3：runner — 最终运行镜像
# 目标：最小化镜像体积和攻击面，只保留运行时必需内容
# ───────────────────────────────────────────────────────────────────────────────
FROM node:20-alpine AS runner

WORKDIR /app

# 设置运行时环境变量
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    # 默认端口，可通过 docker-compose 或 -e PORT=xxx 覆盖
    PORT=3000 \
    # 监听所有网络接口（容器内必须用 0.0.0.0，否则外部无法访问）
    HOSTNAME=0.0.0.0

# ── 安全加固：创建非 root 用户 ──────────────────────────────────────────────────
# 容器默认以 root 运行，存在安全风险
# 创建独立的 nodejs 用户组和 nextjs 用户，遵循最小权限原则
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# ── 复制构建产物 ────────────────────────────────────────────────────────────────
# 仅从 builder 阶段复制运行时需要的文件，不包含源码和 devDependencies

# 静态资源：CSS、JS chunk 等（由 Next.js 服务器直接 serve）
COPY --from=builder /app/.next/static ./.next/static

# 公共静态文件（图片、favicon 等）
COPY --from=builder /app/public ./public

# standalone 目录：包含精简的 node_modules 和 server.js 入口
# --chown=nextjs:nodejs 确保文件归属于非 root 用户
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./

# ── 切换到非 root 用户 ──────────────────────────────────────────────────────────
USER nextjs

# 声明容器对外暴露的端口（仅文档作用，实际映射由 docker-compose ports 控制）
EXPOSE 3000

# 健康检查：每 30 秒检查一次，连续 3 次失败标记为 unhealthy
# 容器编排系统（Kubernetes、ECS）依赖此信息进行流量调度
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:3000/ || exit 1

# 启动命令：直接运行 standalone server，无需 Next.js CLI
# standalone 模式的 server.js 是标准 Node.js HTTP 服务器，启动更快、内存占用更低
CMD ["node", "server.js"]
