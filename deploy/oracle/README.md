# Oracle Cloud 免费长期部署

这套项目更适合部署到 Oracle Cloud Always Free VM。

## 为什么推荐 Oracle Cloud

- 长期免费，不是临时试用
- 可以跑常驻 Java 服务，不会像部分平台那样空闲休眠
- 可以给别人电脑和手机直接访问公网地址

## 推荐机器

- `VM.Standard.A1.Flex`：Always Free 可用，适合长期运行
- 或 `VM.Standard.E2.1.Micro`：适合更轻量的测试

## 开通服务器时要做的事

1. 在 Oracle Cloud 控制台创建 Ubuntu 或 Oracle Linux 虚拟机
2. 给实例分配公网 IP
3. 在入站规则里放行 `8080/TCP`
4. 用 SSH 连上服务器

## 服务器上执行

假设你已经把仓库传到服务器：

```bash
cd /path/to/plane-battle
sudo bash deploy/oracle/install.sh
```

安装脚本会自动完成这些事情：

- 安装 JDK 21
- 编译 Java 后端
- 复制前端静态资源
- 创建 `systemd` 服务
- 启动游戏服务
- 尝试放行系统防火墙

## 常用命令

查看服务状态：

```bash
systemctl status plane-battle
```

查看实时日志：

```bash
journalctl -u plane-battle -f
```

重启服务：

```bash
sudo systemctl restart plane-battle
```

## 对外访问

默认地址：

```text
http://你的服务器公网IP:8080
```

如果后面你有域名，我可以继续帮你加：

- `Nginx`
- `HTTPS`
- `80/443` 标准端口
- 自动重启和日志轮转
