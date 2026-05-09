#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
BUILD_DIR="$ROOT_DIR/build-linux"
INSTALL_DIR="${INSTALL_DIR:-/opt/plane-battle}"
APP_USER="${APP_USER:-planebattle}"
PORT="${PORT:-8080}"
SERVICE_NAME="${SERVICE_NAME:-plane-battle}"

if [[ "${EUID}" -ne 0 ]]; then
  echo "请使用 root 或 sudo 运行此脚本。"
  exit 1
fi

install_java() {
  if command -v dnf >/dev/null 2>&1; then
    dnf install -y java-21-openjdk-devel
  elif command -v apt-get >/dev/null 2>&1; then
    apt-get update
    apt-get install -y openjdk-21-jdk
  else
    echo "未识别的包管理器，请手动安装 JDK 21。"
    exit 1
  fi
}

prepare_user() {
  if ! id "$APP_USER" >/dev/null 2>&1; then
    useradd --system --create-home --shell /bin/bash "$APP_USER"
  fi
}

build_app() {
  rm -rf "$BUILD_DIR"
  mkdir -p "$BUILD_DIR/classes"
  find "$ROOT_DIR/src/main/java" -name "*.java" | sort > "$BUILD_DIR/sources.txt"

  javac --add-modules jdk.httpserver --release 21 -encoding UTF-8 \
    -d "$BUILD_DIR/classes" @"$BUILD_DIR/sources.txt"

  jar --create \
    --file "$BUILD_DIR/plane-battle-server.jar" \
    --main-class com.codex.planebattle.PlaneBattleServer \
    -C "$BUILD_DIR/classes" .
}

install_app() {
  mkdir -p "$INSTALL_DIR"
  rm -rf "$INSTALL_DIR/web"
  mkdir -p "$INSTALL_DIR/data"
  cp "$BUILD_DIR/plane-battle-server.jar" "$INSTALL_DIR/plane-battle-server.jar"
  cp -R "$ROOT_DIR/web" "$INSTALL_DIR/web"
  chown -R "$APP_USER:$APP_USER" "$INSTALL_DIR"
}

write_service() {
  cat > "/etc/systemd/system/${SERVICE_NAME}.service" <<EOF
[Unit]
Description=Plane Battle Game Server
After=network.target

[Service]
Type=simple
User=${APP_USER}
WorkingDirectory=${INSTALL_DIR}
ExecStart=/usr/bin/java --add-modules jdk.httpserver -jar ${INSTALL_DIR}/plane-battle-server.jar --host=0.0.0.0 --port=${PORT} --home=${INSTALL_DIR}
Restart=always
RestartSec=3
LimitNOFILE=65535

[Install]
WantedBy=multi-user.target
EOF

  systemctl daemon-reload
  systemctl enable --now "${SERVICE_NAME}"
}

open_firewall() {
  if command -v firewall-cmd >/dev/null 2>&1; then
    firewall-cmd --permanent --add-port="${PORT}/tcp" || true
    firewall-cmd --reload || true
  elif command -v ufw >/dev/null 2>&1; then
    ufw allow "${PORT}/tcp" || true
  fi
}

print_summary() {
  echo
  echo "部署完成。"
  echo "服务名: ${SERVICE_NAME}"
  echo "安装目录: ${INSTALL_DIR}"
  echo "端口: ${PORT}"
  echo
  echo "查看状态:"
  echo "  systemctl status ${SERVICE_NAME}"
  echo
  echo "查看日志:"
  echo "  journalctl -u ${SERVICE_NAME} -f"
  echo
  echo "浏览器访问:"
  echo "  http://你的云服务器公网IP:${PORT}"
  echo
}

install_java
prepare_user
build_app
install_app
write_service
open_firewall
print_summary
