# EdgeOne 免费部署

这套项目现在支持部署到 `EdgeOne Pages`，更适合国内手机和电脑直接访问。

## 1. 准备账号

1. 打开 EdgeOne Pages 官网：
   [https://pages.edgeone.ai/](https://pages.edgeone.ai/)
2. 注册并登录账号
3. 进入 `Pages` 控制台

官方说明：
- EdgeOne Pages 支持直接上传和 CLI 部署
- API Token 可用于本地或 CI/CD 发布

来源：
- [Direct Upload](https://pages.edgeone.ai/document/direct-upload)
- [EdgeOne CLI](https://pages.edgeone.ai/document/edgeone-cli)
- [API Token](https://pages.edgeone.ai/document/api-token)

## 2. 获取 API Token

1. 在 Pages 控制台进入 `API Token`
2. 点击 `Create API Token`
3. 复制生成的 Token

## 3. 安装 CLI

```bash
npm install -g edgeone
```

如果 PowerShell 限制脚本执行，可以改用：

```bash
cmd /c npm install -g edgeone
```

## 4. 一键部署

在项目根目录执行：

```bash
edgeone pages deploy -n plane-battle-edgeone -t 你的_TOKEN
```

或者使用已经构建好的产物目录：

```bash
npm run build:edgeone
edgeone pages deploy ./edgeone-dist -n plane-battle-edgeone -t 你的_TOKEN
```

部署成功后，EdgeOne 会返回一个默认公网域名，通常是：

```text
https://你的项目名.edgeone.app
```

## 5. 可选：开启 KV 持久排行榜

说明：
- 不开启 KV 也能玩
- 不开启 KV 时，排行榜会退化成运行时内存缓存，不保证长期持久
- 开启 KV 后，排行榜才会真正持久保存

官方 KV 文档：
- [KV Storage](https://pages.edgeone.ai/zh/document/kv-storage)
- [Pages KV Integration](https://pages.edgeone.ai/zh/document/pages-kv-integration)

开启步骤：

1. 在 Pages 控制台进入 `KV 存储`
2. 点击 `立即申请`
3. 申请通过后创建一个命名空间，例如：`plane-battle-kv`
4. 把这个命名空间绑定到当前项目
5. 绑定时变量名填：

```text
plane_battle_kv
```

绑定完成后重新部署一次即可。

## 6. 本地调试

```bash
edgeone pages dev
```

默认本地地址通常是：

```text
http://localhost:8088
```
