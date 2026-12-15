Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$op=[Windows.Storage.StorageFile]::GetFileFromPathAsync('C:\Users\88698\Downloads\Video Project 2.mp4')
$method=[System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.IsGenericMethodDefinition -and $_.GetGenericArguments().Count -eq 1 -and $_.GetParameters().Count -eq 1 } | Select-Object -First 1
$task=$method.MakeGenericMethod([Windows.Storage.StorageFile]).Invoke($null,@($op))
try { $task.Wait() } catch { $_.Exception.GetBaseException().ToString(); exit 1 }
$task.Result | Select-Object Name,Path
