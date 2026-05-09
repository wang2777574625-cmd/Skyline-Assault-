# Skyline Assault 飞机大战

一个轻量级全栈飞机大战项目，支持两种运行方式：

- 本地版后端：纯 Java `HttpServer`
- 公网免费部署版：EdgeOne Pages + Edge Functions
- 备选海外部署版：Cloudflare Workers + D1
- 前端：原生 HTML/CSS/JavaScript + Canvas，支持键盘、鼠标、触屏
- 运行方式：电脑和手机都可以通过浏览器访问；手机和电脑在同一局域网下即可

## 目录结构

```text
src/main/java/com/codex/planebattle/
  PlaneBattleServer.java
  ScoreStore.java
web/
  index.html
  styles.css
  app.js
  manifest.webmanifest
  sw.js
  icon.svg
build.cmd
run.cmd
```

## 本地启动

### 方式 1：命令行

在项目根目录执行：

```bat
build.cmd
run.cmd
```

默认启动地址：

- 电脑本机：`http://localhost:8080`
- 手机访问：`http://你的电脑局域网IP:8080`

### 方式 2：IDEA

1. 用 IDEA 打开整个项目目录
2. 配置 JDK 21 或更高版本
3. 运行 `src/main/java/com/codex/planebattle/PlaneBattleServer.java` 里的 `main` 方法
4. 浏览器访问 `http://localhost:8080`

## 手机访问

1. 保证手机和电脑连接同一个 Wi-Fi
2. 启动服务后，查看电脑的局域网 IPv4 地址
3. 手机上访问：`http://电脑IPv4地址:8080`

## 免费长期公网部署

如果主要给国内手机和电脑访问，推荐优先部署到 EdgeOne 免费版。

EdgeOne 部署说明见：

- [DEPLOY_EDGEONE.md](/D:/飞机大战项目/DEPLOY_EDGEONE.md)

如果你需要海外边缘部署，也保留了 Cloudflare 方案：

Cloudflare 部署说明见：

- [DEPLOY_CLOUDFLARE.md](/D:/飞机大战项目/DEPLOY_CLOUDFLARE.md)

如果你有云服务器，也保留了 Oracle Linux / Ubuntu 的脚本化部署方案：

- [deploy/oracle/README.md](/D:/飞机大战项目/deploy/oracle/README.md)

## 前后端接口

- `GET /api/health`：服务健康检查
- `GET /api/config`：游戏配置、操作说明、排行榜
- `POST /api/sessions`：开局创建会话
- `GET /api/scores`：获取排行榜
- `POST /api/scores`：上传成绩

## 可改进方向

- 增加用户登录和云端存档
- 接入 WebSocket 实时多人对战
- 增加 BOSS 技能树、道具商店、皮肤系统
- 将排行榜存储从本地 TSV 文件升级到 MySQL / Redis
