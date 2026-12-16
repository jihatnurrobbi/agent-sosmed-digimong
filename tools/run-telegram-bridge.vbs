Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "C:\Sosmed Digimong"
WshShell.Run """C:\Program Files\nodejs\node.exe"" ""C:\Sosmed Digimong\tools\telegram-bridge.mjs""", 0, False
