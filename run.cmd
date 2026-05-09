@echo off
chcp 65001 >nul
setlocal

set "ROOT=%~dp0"

if not exist "%ROOT%dist\plane-battle-server.jar" (
  call "%ROOT%build.cmd"
  if errorlevel 1 exit /b 1
)

pushd "%ROOT%dist"
echo.
echo Skyline Assault is starting...
echo Local: http://localhost:8080
echo LAN  : http://你的电脑局域网IP:8080
echo.
java --add-modules jdk.httpserver -jar plane-battle-server.jar --host=0.0.0.0 --port=8080
set "EXIT_CODE=%ERRORLEVEL%"
popd

exit /b %EXIT_CODE%

