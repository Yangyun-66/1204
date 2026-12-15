Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Media.Editing.MediaComposition,Windows.Media.Editing,ContentType=WindowsRuntime]
$null=[Windows.Media.Editing.MediaClip,Windows.Media.Editing,ContentType=WindowsRuntime]
$null=[Windows.Media.Editing.MediaOverlay,Windows.Media.Editing,ContentType=WindowsRuntime]
$null=[Windows.Media.Editing.MediaOverlayLayer,Windows.Media.Editing,ContentType=WindowsRuntime]
$null=[Windows.Media.Editing.BackgroundAudioTrack,Windows.Media.Editing,ContentType=WindowsRuntime]
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
function Show-Type($t){Write-Output ('### '+$t.FullName);$t.GetMethods()|Where-Object{$_.DeclaringType -eq $t}|ForEach-Object{$_.Name+' ['+(($_.GetParameters()|%{$_.ParameterType.ToString()})-join ',')+'] => '+$_.ReturnType.ToString()};$t.GetConstructors()|ForEach-Object{'CTOR '+(($_.GetParameters()|%{$_.ParameterType.ToString()})-join ',')};$t.GetProperties()|ForEach-Object{'PROP '+$_.Name+' '+$_.PropertyType.ToString()}}
Show-Type ([Windows.Media.Editing.MediaClip]);Show-Type ([Windows.Media.Editing.MediaOverlay]);Show-Type ([Windows.Media.Editing.MediaOverlayLayer]);Show-Type ([Windows.Media.Editing.BackgroundAudioTrack]);Show-Type ([Windows.Media.Editing.MediaComposition])
