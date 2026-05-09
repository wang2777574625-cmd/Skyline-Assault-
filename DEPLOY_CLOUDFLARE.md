# Cloudflare 免费部署

这套项目现在支持部署到 Cloudflare Workers，不需要信用卡。

## 1. 准备 API Token 与 Account ID

推荐直接用 API Token，稳定性比浏览器 OAuth 更好。

1. 打开 Cloudflare 的 API Tokens 页面：
   https://dash.cloudflare.com/profile/api-tokens
2. 点击 `Create Token`
3. 优先选择 `Edit Cloudflare Workers` 模板
4. 在账户权限里，额外确认包含 `D1: Write`
5. 资源范围选你自己的账户
6. 创建后复制生成的 Token
7. 再到 Cloudflare 控制台右侧账户信息里复制 `Account ID`

然后在项目根目录新建 `.env`：

```bash
CLOUDFLARE_API_TOKEN=你的_API_Token
CLOUDFLARE_ACCOUNT_ID=你的_Account_ID
```

## 2. 验证认证

```bash
cmd /c "set CLOUDFLARE_API_TOKEN=你的_API_Token&& set CLOUDFLARE_ACCOUNT_ID=你的_Account_ID&& npx wrangler whoami"
```

如果返回 Cloudflare 用户信息，就说明认证成功。

## 3. 安装依赖

```bash
npm install
```

如果你在 Windows PowerShell 遇到脚本策略问题，可以改用：

```bash
cmd /c npm install
```

## 4. 创建 D1 数据库

```bash
cmd /c "set CLOUDFLARE_API_TOKEN=你的_API_Token&& set CLOUDFLARE_ACCOUNT_ID=你的_Account_ID&& npx wrangler d1 create plane-battle-db"
```

命令执行后，Wrangler 会输出一段 `d1_databases` 配置。
如果它询问是否自动写入 `wrangler.jsonc`，直接选 `Yes`。

## 5. 初始化数据库表

```bash
cmd /c "set CLOUDFLARE_API_TOKEN=你的_API_Token&& set CLOUDFLARE_ACCOUNT_ID=你的_Account_ID&& npx wrangler d1 execute plane-battle-db --remote --file ./cloudflare/schema.sql"
```

## 6. 部署上线

```bash
cmd /c "set CLOUDFLARE_API_TOKEN=你的_API_Token&& set CLOUDFLARE_ACCOUNT_ID=你的_Account_ID&& npx wrangler deploy"
```

部署成功后，终端会输出一个公网地址，例如：

```text
https://plane-battle-game.<your-subdomain>.workers.dev
```

## 7. 后续更新

改完代码后重新发布：

```bash
cmd /c "set CLOUDFLARE_API_TOKEN=你的_API_Token&& set CLOUDFLARE_ACCOUNT_ID=你的_Account_ID&& npx wrangler deploy"
```

## 8. 本地预览

```bash
npx wrangler dev
```

本地地址通常是：

```text
http://127.0.0.1:8787
```
