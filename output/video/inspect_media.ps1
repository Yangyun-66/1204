Add-Type -AssemblyName System.Runtime.WindowsRuntime
$clipType = [Windows.Media.Editing.MediaClip,Windows.Media.Editing,ContentType=WindowsRuntime]
$clipType.GetMethods() | Where-Object Name -match 'Thumbnail|CreateFromFile' | Select-Object Name,IsStatic,@{n='Args';e={$_.GetParameters().Count}},ToString | Format-Table -AutoSize
$compType = [Windows.Media.Editing.MediaComposition,Windows.Media.Editing,ContentType=WindowsRuntime]
$compType.GetMethods() | Where-Object Name -match 'Thumbnail|Render|Create' | ForEach-Object { $_.Name+' => '+$_.ReturnType.ToString()+' GEN '+(($_.ReturnType.GenericTypeArguments|%{$_.FullName})-join ',') }
$synthType = [Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$synthType.GetProperties() | Where-Object Name -match 'Voice|AllVoices' | Select-Object Name,IsStatic,PropertyType | Format-Table -AutoSize
$voices = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices
$voices | Select-Object Id,DisplayName,Language,Gender | Format-Table -AutoSize
$is=[Windows.Graphics.Imaging.ImageStream,Windows.Graphics,ContentType=WindowsRuntime]
$is.GetMethods() | Select-Object Name,@{n='Args';e={$_.GetParameters().Count}},@{n='Types';e={($_.GetParameters()|%{$_.ParameterType.ToString()}) -join ', '}},@{n='Return';e={$_.ReturnType.ToString()}} | Format-Table -AutoSize
