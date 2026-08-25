$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$Cli = Join-Path $RepoRoot "cli\s.js"
$Node = (Get-Command node).Source
$SchemeKey = "HKCU:\Software\Classes\s"

New-Item -Path $SchemeKey -Force | Out-Null
Set-ItemProperty -Path $SchemeKey -Name "(default)" -Value "URL:s Secure Web Shorthand"
New-ItemProperty -Path $SchemeKey -Name "URL Protocol" -Value "" -PropertyType String -Force | Out-Null
$CommandKey = Join-Path $SchemeKey "shell\open\command"
New-Item -Path $CommandKey -Force | Out-Null
Set-ItemProperty -Path $CommandKey -Name "(default)" -Value ('"{0}" "{1}" --open "%1"' -f $Node, $Cli)

Write-Host "Registered s: for the current user. Test with: Start-Process 's:example.com'"
