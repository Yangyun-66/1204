Add-Type -AssemblyName System.Runtime.WindowsRuntime
Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName WindowsBase
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference='Stop'
$null = [Windows.Media.Editing.MediaClip,Windows.Media.Editing,ContentType=WindowsRuntime]
$null = [Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null = [Windows.Media.Editing.MediaComposition,Windows.Media.Editing,ContentType=WindowsRuntime]
$null = [Windows.Media.Editing.VideoFramePrecision,Windows.Media.Editing,ContentType=WindowsRuntime]
function Await-WinRT($operation,$resultType) {
    $method = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.IsGenericMethodDefinition -and $_.GetGenericArguments().Count -eq 1 -and $_.GetParameters().Count -eq 1 } | Select-Object -First 1
    $task = $method.MakeGenericMethod($resultType).Invoke($null,@($operation))
    $task.Wait()
    return $task.Result
}
$source = 'C:\Users\88698\Downloads\Video Project 2.mp4'
$outDir = 'C:\Users\88698\Desktop\1204\output\video\frames'
New-Item -ItemType Directory -Path $outDir -Force | Out-Null
$file = Await-WinRT ([Windows.Storage.StorageFile]::GetFileFromPathAsync($source)) ([Windows.Storage.StorageFile])
$clip = Await-WinRT ([Windows.Media.Editing.MediaClip]::CreateFromFileAsync($file)) ([Windows.Media.Editing.MediaClip])
$composition = New-Object Windows.Media.Editing.MediaComposition
$ivector=[Type]::GetType('Windows.Foundation.Collections.IVector`1, Windows.Foundation.FoundationContract, ContentType=WindowsRuntime')
$vecType=$ivector.MakeGenericType([Windows.Media.Editing.MediaClip]);$vecType.GetMethod('Append').Invoke($composition.Clips,@($clip)) | Out-Null
$times = @(0,5,10,15,20,23,26,29,35,40,50,60,70,80,90,100,110,115)
foreach($sec in $times) {
    $stream = Await-WinRT ($composition.GetThumbnailAsync([TimeSpan]::FromSeconds($sec),320,180,[Windows.Media.Editing.VideoFramePrecision]::NearestFrame)) ([Windows.Graphics.Imaging.ImageStream])
    $netStream = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($stream)
    $bitmap = New-Object System.Windows.Media.Imaging.BitmapImage
    $bitmap.BeginInit(); $bitmap.CacheOption=[System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad; $bitmap.StreamSource=$netStream; $bitmap.EndInit(); $bitmap.Freeze()
    $encoder=New-Object System.Windows.Media.Imaging.JpegBitmapEncoder; $encoder.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($bitmap))
    $path=Join-Path $outDir ('frame_{0:D3}.jpg' -f $sec); $fs=[IO.File]::Create($path); $encoder.Save($fs); $fs.Dispose(); $netStream.Dispose(); $stream.Dispose()
}
$thumbs=Get-ChildItem $outDir -Filter '*.jpg' | Sort-Object Name
$cellW=320; $cellH=210; $cols=3; $rows=[Math]::Ceiling($thumbs.Count/$cols)
$sheet=New-Object System.Drawing.Bitmap ($cellW*$cols),($cellH*$rows)
$g=[System.Drawing.Graphics]::FromImage($sheet); $g.Clear([System.Drawing.Color]::White); $font=New-Object System.Drawing.Font('Arial',12)
for($i=0;$i -lt $thumbs.Count;$i++){ $x=($i%$cols)*$cellW; $y=[Math]::Floor($i/$cols)*$cellH; $img=[System.Drawing.Image]::FromFile($thumbs[$i].FullName); $g.DrawImage($img,$x,$y,$cellW,180); $label=[IO.Path]::GetFileNameWithoutExtension($thumbs[$i].Name).Replace('frame_','t=')+' sec'; $g.DrawString($label,$font,[System.Drawing.Brushes]::Black,$x+8,$y+184); $img.Dispose() }
$sheet.Save('C:\Users\88698\Desktop\1204\output\video\contact_sheet.jpg',[System.Drawing.Imaging.ImageFormat]::Jpeg); $g.Dispose();$sheet.Dispose();Write-Output 'contact sheet ready'
