#!/usr/bin/env pwsh

Write-Host "Starting pipeline monitoring..." -ForegroundColor Green

do {
    try {
        $runData = gh run list --limit 1 --json status,conclusion | ConvertFrom-Json
        $status = $runData[0].status
        $conclusion = $runData[0].conclusion
        
        $timestamp = Get-Date -Format 'HH:mm:ss'
        Write-Host "$timestamp - Pipeline status: $status" -ForegroundColor Yellow
        
        if ($status -eq "completed") {
            Write-Host "Pipeline completed with conclusion: $conclusion" -ForegroundColor Green
            break
        }
        
        Start-Sleep 60
    }
    catch {
        Write-Host "Error checking pipeline status: $_" -ForegroundColor Red
        Start-Sleep 10
    }
} while ($true)

Write-Host "Pipeline monitoring complete!" -ForegroundColor Green