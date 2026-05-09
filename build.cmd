@echo off
chcp 65001 >nul
setlocal

set "ROOT=%~dp0"

if exist "%ROOT%build" rmdir /s /q "%ROOT%build"
if exist "%ROOT%dist" rmdir /s /q "%ROOT%dist"

mkdir "%ROOT%build\classes"
dir /s /b "%ROOT%src\main\java\*.java" > "%ROOT%build\sources.txt"

javac --add-modules jdk.httpserver --release 21 -encoding UTF-8 -d "%ROOT%build\classes" @"%ROOT%build\sources.txt"
if errorlevel 1 exit /b 1

mkdir "%ROOT%dist"
jar --create --file "%ROOT%dist\plane-battle-server.jar" --main-class com.codex.planebattle.PlaneBattleServer -C "%ROOT%build\classes" .
if errorlevel 1 exit /b 1

xcopy "%ROOT%web" "%ROOT%dist\web" /E /I /Y >nul
mkdir "%ROOT%dist\data" >nul 2>nul

echo.
echo Build complete.
echo Output: %ROOT%dist\plane-battle-server.jar
