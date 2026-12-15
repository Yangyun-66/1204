Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$null=[Windows.Media.SpeechSynthesis.SpeechSynthesisStream,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$synth=New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$voice=[Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.Language -eq 'zh-TW' -and $_.DisplayName -match 'Yating' } | Select-Object -First 1
$synth.Voice=$voice
$text=([char]0x4E2D)+([char]0x5927)+([char]0x98DF)+([char]0x523B)+([char]0xFF0C)+([char]0x8B93)+([char]0x4F60)+([char]0x66F4)+([char]0x5FEB)+([char]0x627E)+([char]0x5230)+([char]0x6821)+([char]0x5712)+([char]0x5468)+([char]0x908A)+([char]0x7F8E)+([char]0x98DF)+([char]0x3002)
$operation=$synth.SynthesizeTextToStreamAsync($text)
$method=[System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.IsGenericMethodDefinition -and $_.GetGenericArguments().Count -eq 1 -and $_.GetParameters().Count -eq 1 } | Select-Object -First 1
$task=$method.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]).Invoke($null,@($operation))
$task.Wait()
$stream=$task.Result
$sourceStream=[System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($stream)
$destination=[System.IO.File]::Create('C:\Users\88698\Desktop\1204\output\video\tts_sample.wav')
$sourceStream.CopyTo($destination)
$destination.Dispose();$sourceStream.Dispose();$stream.Dispose()
Write-Output 'wav created'
