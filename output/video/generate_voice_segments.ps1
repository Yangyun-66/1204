Add-Type -AssemblyName System.Runtime.WindowsRuntime
$ErrorActionPreference='Stop'
$null=[Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$null=[Windows.Media.SpeechSynthesis.SpeechSynthesisStream,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$segments=@(
  @{Start=0.0;End=7.0;Text='中大食刻，是為校園生活打造的美食地圖，讓你更快找到下一餐。'},
  @{Start=7.0;End=9.75;Text='先看學生優惠專區。'},
  @{Start=9.75;End=16.5;Text='內用滿八十元送溏心蛋，另外還有九折。'},
  @{Start=16.5;End=20.0;Text='接著看看轉角麵所資訊。'},
  @{Start=20.0;End=23.0;Text='Google 地圖看位置。'},
  @{Start=23.0;End=36.0;Text='地圖開啟後可以確認店家位置、查看周邊路線，方便規劃怎麼前往。'},
  @{Start=36.0;End=48.0;Text='回到附近清單，依預算和餐點類型篩選。'},
  @{Start=48.0;End=60.0;Text='比較附近店家的距離與平均消費，找出合適選擇。'},
  @{Start=60.0;End=68.0;Text='還沒決定，就用轉盤幫你抽出一家店。'},
  @{Start=68.0;End=78.0;Text='從候選店家轉出結果，直接接著看店家資訊。'},
  @{Start=78.0;End=93.0;Text='店家頁面整理營業時間、菜單，也能瀏覽匿名評價。'},
  @{Start=93.0;End=108.0;Text='挑選標籤，寫下用餐心得，不必公開個人姓名。'},
  @{Start=108.0;End=116.0;Text='送出後查看其他心得，讓選擇更有參考。'},
  @{Start=116.0;End=120.0;Text='中大食刻，輕鬆找到下一餐。'}
)
$synth=New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$voice=[Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices|Where-Object{$_.Language -eq 'zh-TW' -and $_.DisplayName -match 'Yating'}|Select-Object -First 1
$synth.Voice=$voice
$asTask=[System.WindowsRuntimeSystemExtensions].GetMethods()|Where-Object{$_.Name -eq 'AsTask' -and $_.IsGenericMethodDefinition -and $_.GetGenericArguments().Count -eq 1 -and $_.GetParameters().Count -eq 1}|Select-Object -First 1
$out='C:\Users\88698\Desktop\1204\output\video\voice_segments';New-Item -ItemType Directory -Path $out -Force|Out-Null
for($i=0;$i -lt $segments.Count;$i++){
  $op=$synth.SynthesizeTextToStreamAsync($segments[$i].Text)
  $task=$asTask.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]).Invoke($null,@($op));$task.Wait();$stream=$task.Result
  $reader=[System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($stream);$path=Join-Path $out ('voice_{0:D2}.wav' -f ($i+1));$writer=[IO.File]::Create($path);$reader.CopyTo($writer);$writer.Dispose();$reader.Dispose();$stream.Dispose()
  Write-Output ('created '+($i+1)+'/'+$segments.Count)
}




