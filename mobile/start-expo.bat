@echo off
echo Killing processes on port 8081...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8081 ^| findstr LISTENING') do (
    echo Killing process %%a
    taskkill /f /pid %%a >nul 2>&1
)

echo Killing Node.js processes...
taskkill /f /im node.exe >nul 2>&1

echo Starting Expo server on port 8081...
npx expo start --clear --port 8081
