Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$null=[Windows.Media.SpeechSynthesis.SpeechSynthesisStream,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$synth=New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$voice=[Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices|Where-Object{$_.Language -eq 'zh-TW' -and $_.DisplayName -match 'Yating'}|Select-Object -First 1
$synth.Voice=$voice
$operation = $synth.SynthesizeTextToStreamAsync('中大食刻，讓你更快找到校園周邊美食。')
$m=[System.WindowsRuntimeSystemExtensions].GetMethods()|Where-Object{$_.Name -eq 'AsTask' -and $_.IsGenericMethodDefinition -and $_.GetGenericArguments().Count -eq 1 -and $_.GetParameters().Count -eq 1}|Select-Object -First 1
$task=$m.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]).Invoke($null,@($operation))
$task.Wait()
$stream=$task.Result
$readerStream = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($stream)
$targetPath = 'C:\Users\88698\Desktop\1204\output\video\tts_sample.wav'
$writerStream = [System.IO.File]::Create($targetPath)
$readerStream.CopyTo($writerStream)
$writerStream.Dispose()
$readerStream.Dispose()
$stream.Dispose()
Write-Output 'wav created'
