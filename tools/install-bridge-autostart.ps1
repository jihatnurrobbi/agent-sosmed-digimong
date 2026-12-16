# Pasang Telegram Bridge digimong.id sebagai Windows Scheduled Task:
# 1. Auto-start saat Windows login (delay 20 detik tunggu jaringan siap, 0 jendela hitam)
# 2. Watchdog self-healing tiap 15 menit (jika bridge masih hidup langsung skip; jika mati otomatis bangkit lagi)
# 3. Tanpa batas waktu eksekusi & tetap jalan di baterai/listrik
$RootDir = "C:\Sosmed Digimong"
$NodeExe = (Get-Command node).Source
$VbsPath = Join-Path $RootDir "tools\run-telegram-bridge.vbs"
$PidFile = Join-Path $RootDir "tmp\telegram-bridge.pid"

$VbsContent = @"
Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "$RootDir"
WshShell.Run """$NodeExe"" ""$RootDir\tools\telegram-bridge.mjs""", 0, False
"@
Set-Content -Path $VbsPath -Value $VbsContent -Encoding ASCII

# Hentikan instance lama jika ada agar versi terbaru langsung aktif
if (Test-Path $PidFile) {
  $OldPid = (Get-Content $PidFile -Raw).Trim()
  if ($OldPid) {
    Stop-Process -Id $OldPid -Force -ErrorAction SilentlyContinue
    Start-Sleep -Milliseconds 600
  }
}

$Action = New-ScheduledTaskAction -Execute "wscript.exe" -Argument "`"$VbsPath`"" -WorkingDirectory $RootDir

$LogonTrigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
$LogonTrigger.Delay = "PT20S"

$WatchdogTrigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 15)

$Settings = New-ScheduledTaskSettingsSet `
  -AllowStartIfOnBatteries `
  -DontStopIfGoingOnBatteries `
  -StartWhenAvailable `
  -RestartCount 5 `
  -RestartInterval (New-TimeSpan -Minutes 1) `
  -ExecutionTimeLimit (New-TimeSpan -Days 0)

Register-ScheduledTask `
  -TaskName "DigimongTelegramBridge" `
  -Action $Action `
  -Trigger @($LogonTrigger, $WatchdogTrigger) `
  -Settings $Settings `
  -Description "Telegram 2-Way Control Center Bridge + Self-Healing Watchdog untuk digimong.id (0 API token AI)" `
  -Force | Out-Null

Start-ScheduledTask -TaskName "DigimongTelegramBridge"
Start-Sleep -Seconds 3

if (Test-Path $PidFile) {
  $BridgePid = (Get-Content $PidFile -Raw).Trim()
  $Proc = Get-Process -Id $BridgePid -ErrorAction SilentlyContinue
  if ($Proc) {
    Write-Host "OK: 'DigimongTelegramBridge' terpasang (AtLogOn +20s & Watchdog tiap 15 menit) dan AKTIF di background (PID $BridgePid)."
    exit 0
  }
}
Write-Error "Bridge belum terdeteksi aktif. Cek tmp\telegram-bridge.log"
exit 1
