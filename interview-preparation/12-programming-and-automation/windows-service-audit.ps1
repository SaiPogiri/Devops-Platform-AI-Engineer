<#
.SYNOPSIS
    Read-only Windows Server health audit for services, disks, and scheduled jobs.
.EXAMPLE
    ./windows-service-audit.ps1 -MinFreePct 15 -OutputJson ./health-report.json
#>
[CmdletBinding()]
param(
    [int]$MinFreePct = 15,
    [string]$OutputJson = ""
)

$ErrorActionPreference = "Stop"

$stoppedServices = Get-Service |
    Where-Object { $_.StartType -eq "Automatic" -and $_.Status -ne "Running" } |
    Select-Object Name, DisplayName, Status

$lowDisks = Get-CimInstance -ClassName Win32_LogicalDisk -Filter "DriveType=3" |
    ForEach-Object {
        $freePct = if ($_.Size -gt 0) { [math]::Round(($_.FreeSpace / $_.Size) * 100, 1) } else { 0 }
        [PSCustomObject]@{
            Drive   = $_.DeviceID
            FreeGB  = [math]::Round($_.FreeSpace / 1GB, 2)
            SizeGB  = [math]::Round($_.Size / 1GB, 2)
            FreePct = $freePct
        }
    } | Where-Object { $_.FreePct -lt $MinFreePct }

$failedTasks = Get-ScheduledTask |
    Get-ScheduledTaskInfo |
    Where-Object { $_.LastTaskResult -ne 0 -and $_.LastTaskResult -ne 267009 } | # 267009 = running
    Select-Object TaskName, TaskPath, LastRunTime, LastTaskResult

$report = [PSCustomObject]@{
    ComputerName    = $env:COMPUTERNAME
    TimestampUtc    = (Get-Date).ToUniversalTime().ToString("o")
    StoppedServices = @($stoppedServices)
    LowDisks        = @($lowDisks)
    FailedTasks     = @($failedTasks)
}

if ($OutputJson) {
    $report | ConvertTo-Json -Depth 4 | Set-Content -Path $OutputJson -Encoding UTF8
    Write-Host "Audit report written to $OutputJson"
} else {
    $report | ConvertTo-Json -Depth 4
}

if ($report.StoppedServices.Count -gt 0 -or $report.LowDisks.Count -gt 0) {
    exit 1
}
exit 0
