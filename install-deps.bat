@echo off
rem 此批处理文件用于绕过PowerShell执行策略限制，直接运行npm install

setlocal
echo 开始安装项目依赖...

rem 使用cmd.exe直接运行npm命令，避免使用PowerShell脚本
cmd /c npm install

if %ERRORLEVEL% EQU 0 (
    echo 依赖安装成功！
) else (
    echo 依赖安装失败，请检查错误信息
)

pause
endlocal