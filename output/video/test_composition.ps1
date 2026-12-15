Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null=[Windows.Media.Editing.MediaClip,Windows.Media.Editing,ContentType=WindowsRuntime]
$null=[Windows.Media.Editing.MediaComposition,Windows.Media.Editing,ContentType=WindowsRuntime]
function Await($op,$type){$m=[System.WindowsRuntimeSystemExtensions].GetMethods()|Where-Object{$_.Name -eq 'AsTask' -and $_.IsGenericMethodDefinition -and $_.GetGenericArguments().Count -eq 1 -and $_.GetParameters().Count -eq 1}|Select-Object -First 1;$t=$m.MakeGenericMethod($type).Invoke($null,@($op));$t.Wait();$t.Result}
$f=Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync('C:\Users\88698\Downloads\Video Project 2.mp4')) ([Windows.Storage.StorageFile])
$clip=Await ([Windows.Media.Editing.MediaClip]::CreateFromFileAsync($f)) ([Windows.Media.Editing.MediaClip])
$comp=New-Object Windows.Media.Editing.MediaComposition
$list=$comp.Clips
'LIST TYPE '+$list.GetType().FullName
$ivectorType=[Type]::GetType('Windows.Foundation.Collections.IVector`1, Windows.Foundation.FoundationContract, ContentType=WindowsRuntime',$false)
if(-not $ivectorType){$ivectorType=[Type]::GetType('Windows.Foundation.Collections.IVector`1, Windows.Foundation.Collections, ContentType=WindowsRuntime',$false)}
if(-not $ivectorType){'IVector type not found'; exit 1}
'VECTOR TYPE '+$ivectorType.FullName
$ivectorType.GetMethods()|ForEach-Object {$_.ToString()}
try {$vecType=$ivectorType.MakeGenericType([Windows.Media.Editing.MediaClip]); $append=$vecType.GetMethod('Append'); $append.Invoke($list,@($clip)); 'ADDED'; $getSize=$vecType.GetMethod('get_Size'); 'COUNT '+$getSize.Invoke($list,@())} catch { $_.Exception.ToString() }
