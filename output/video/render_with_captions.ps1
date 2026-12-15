Add-Type -AssemblyName System.Runtime.WindowsRuntime
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference='Stop'
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null=[Windows.Storage.StorageFolder,Windows.Storage,ContentType=WindowsRuntime]
$null=[Windows.Media.Editing.MediaComposition,Windows.Media.Editing,ContentType=WindowsRuntime]
$null=[Windows.Media.Editing.MediaClip,Windows.Media.Editing,ContentType=WindowsRuntime]
$null=[Windows.Media.Editing.MediaOverlay,Windows.Media.Editing,ContentType=WindowsRuntime]
$null=[Windows.Media.Editing.MediaOverlayLayer,Windows.Media.Editing,ContentType=WindowsRuntime]
$null=[Windows.Media.Editing.BackgroundAudioTrack,Windows.Media.Editing,ContentType=WindowsRuntime]
$null=[Windows.Media.Editing.MediaTrimmingPreference,Windows.Media.Editing,ContentType=WindowsRuntime]
function Await($operation,$resultType){$m=[System.WindowsRuntimeSystemExtensions].GetMethods()|Where-Object{$_.Name -eq 'AsTask' -and $_.IsGenericMethodDefinition -and $_.GetGenericArguments().Count -eq 1 -and $_.GetParameters().Count -eq 1}|Select-Object -First 1;$t=$m.MakeGenericMethod($resultType).Invoke($null,@($operation));$t.Wait();$t.Result}
function Add-Vector($collection,$itemType,$item){$open=[Type]::GetType('Windows.Foundation.Collections.IVector`1, Windows.Foundation.FoundationContract, ContentType=WindowsRuntime');$closed=$open.MakeGenericType($itemType);$closed.GetMethod('Append').Invoke($collection,@($item))|Out-Null}
function Draw-Rounded($g,$brush,$rect,$r){$p=New-Object Drawing.Drawing2D.GraphicsPath;$d=$r*2;$p.AddArc($rect.X,$rect.Y,$d,$d,180,90);$p.AddArc($rect.Right-$d,$rect.Y,$d,$d,270,90);$p.AddArc($rect.Right-$d,$rect.Bottom-$d,$d,$d,0,90);$p.AddArc($rect.X,$rect.Bottom-$d,$d,$d,90,90);$p.CloseFigure();$g.FillPath($brush,$p);$p.Dispose()}
$segments=@(
 @{Start=0.0;End=7.0;Text='中大食刻，是為校園生活打造的美食地圖，讓你更快找到下一餐。'},
 @{Start=7.0;End=9.75;Text='先看學生優惠專區。'},
 @{Start=9.75;End=16.5;Text='內用滿八十元送溏心蛋，另外還有九折、贈小菜和主食加量。'},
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
$source='C:\Users\88698\Downloads\Video Project 2.mp4'
$audioPath='C:\Users\88698\Desktop\1204\output\video\Video_Project_2_旁白.wav'
$outputFolder='C:\Users\88698\Desktop\1204\output\video'
$imageFolder=Join-Path $outputFolder 'subtitle_images';New-Item -ItemType Directory -Path $imageFolder -Force|Out-Null
$videoFile=Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($source)) ([Windows.Storage.StorageFile])
$videoClip=Await ([Windows.Media.Editing.MediaClip]::CreateFromFileAsync($videoFile)) ([Windows.Media.Editing.MediaClip]);$videoClip.Volume=0.20
$composition=New-Object Windows.Media.Editing.MediaComposition
Add-Vector $composition.Clips ([Windows.Media.Editing.MediaClip]) $videoClip
$audioFile=Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($audioPath)) ([Windows.Storage.StorageFile])
$audioTrack=Await ([Windows.Media.Editing.BackgroundAudioTrack]::CreateFromFileAsync($audioFile)) ([Windows.Media.Editing.BackgroundAudioTrack]);$audioTrack.Volume=1.0
Add-Vector $composition.BackgroundAudioTracks ([Windows.Media.Editing.BackgroundAudioTrack]) $audioTrack
$layer=New-Object Windows.Media.Editing.MediaOverlayLayer
$font=New-Object Drawing.Font('Microsoft JhengHei UI',34,[Drawing.FontStyle]::Bold,[Drawing.GraphicsUnit]::Pixel)
for($i=0;$i -lt $segments.Count;$i++){
 $item=$segments[$i];$bmp=New-Object Drawing.Bitmap(1920,1080,[Drawing.Imaging.PixelFormat]::Format32bppArgb);$g=[Drawing.Graphics]::FromImage($bmp);$g.Clear([Drawing.Color]::Transparent);$g.TextRenderingHint=[Drawing.Text.TextRenderingHint]::AntiAliasGridFit
 $max=1480;$lines=New-Object System.Collections.Generic.List[string];$line='';foreach($ch in $item.Text.ToCharArray()){$candidate=$line+$ch;if($line -and $g.MeasureString($candidate,$font).Width -gt $max){$lines.Add($line);$line=[string]$ch}else{$line=$candidate}};if($line){$lines.Add($line)}
 $lineH=48;$boxH=[Math]::Max(82,($lines.Count*$lineH)+30);$box=New-Object Drawing.Rectangle(220,(1080-$boxH-50),1480,$boxH);$brush=New-Object Drawing.SolidBrush([Drawing.Color]::FromArgb(218,16,35,29));Draw-Rounded $g $brush $box 18
 $gold=New-Object Drawing.SolidBrush([Drawing.Color]::FromArgb(255,220,169,93));$g.FillRectangle($gold,$box.X+26,$box.Y+16,5,$box.Height-32)
 $white=[Drawing.Brushes]::White;for($j=0;$j -lt $lines.Count;$j++){$sz=$g.MeasureString($lines[$j],$font);$x=960-($sz.Width/2);$y=$box.Y+($box.Height-($lines.Count*$lineH))/2+($j*$lineH);$g.DrawString($lines[$j],$font,[Drawing.Brushes]::Black,$x+1,$y+2);$g.DrawString($lines[$j],$font,$white,$x,$y)}
 $g.Dispose();$brush.Dispose();$gold.Dispose();$png=Join-Path $imageFolder ('subtitle_{0:D2}.png' -f ($i+1));$bmp.Save($png,[Drawing.Imaging.ImageFormat]::Png);$bmp.Dispose()
 $pngFile=Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($png)) ([Windows.Storage.StorageFile]);$duration=[TimeSpan]::FromSeconds($item.End-$item.Start);$imageClip=Await ([Windows.Media.Editing.MediaClip]::CreateFromImageFileAsync($pngFile,$duration)) ([Windows.Media.Editing.MediaClip])
 $rect=New-Object Windows.Foundation.Rect(0,0,1920,1080);$overlay=New-Object Windows.Media.Editing.MediaOverlay -ArgumentList @($imageClip,$rect,1.0);$overlay.Delay=[TimeSpan]::FromSeconds($item.Start);$overlay.AudioEnabled=$false
 Add-Vector $layer.Overlays ([Windows.Media.Editing.MediaOverlay]) $overlay.PSObject.BaseObject
 Write-Output ('prepared subtitle '+($i+1)+'/'+$segments.Count)
}
Add-Vector $composition.OverlayLayers ([Windows.Media.Editing.MediaOverlayLayer]) $layer.PSObject.BaseObject
$folder=Await ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync($outputFolder)) ([Windows.Storage.StorageFolder])
$target=Await ($folder.CreateFileAsync('Video_Project_2_字幕旁白完整版.mp4',[Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
$profile=$composition.CreateDefaultEncodingProfile();$render=$composition.RenderToFileAsync($target,[Windows.Media.Editing.MediaTrimmingPreference]::Precise,$profile)
$renderMethod=[System.WindowsRuntimeSystemExtensions].GetMethods()|Where-Object{$_.Name -eq 'AsTask' -and $_.IsGenericMethodDefinition -and $_.GetGenericArguments().Count -eq 2 -and $_.GetParameters().Count -eq 1}|Select-Object -First 1
$task=$renderMethod.MakeGenericMethod([Windows.Media.Transcoding.TranscodeFailureReason],[Double]).Invoke($null,@($render));$task.Wait();Write-Output ('Render status: '+$task.Result)




