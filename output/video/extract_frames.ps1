Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName WindowsBase
Add-Type -AssemblyName System.Drawing
$source='C:\Users\88698\Downloads\Video Project 2.mp4'
$outDir='C:\Users\88698\Desktop\1204\output\video\frames_actual'
New-Item -ItemType Directory -Path $outDir -Force | Out-Null
$player=New-Object System.Windows.Media.MediaPlayer
$opened=New-Object System.Threading.ManualResetEvent($false)
$player.add_MediaOpened({$opened.Set()})
$player.add_MediaFailed({$opened.Set()})
$player.Open([Uri]$source)
if(-not $opened.WaitOne(15000)){throw 'MediaPlayer open timed out'}
$player.IsMuted=$true
$times=@(0,4,8,12,16,20,23,26,29,35,40,50,60,70,80,90,100,110,115)
foreach($sec in $times){
  $player.Position=[TimeSpan]::FromSeconds($sec); $player.Play(); Start-Sleep -Milliseconds 650; $player.Pause(); Start-Sleep -Milliseconds 150
  $visual=New-Object System.Windows.Media.DrawingVisual; $dc=$visual.RenderOpen(); $dc.DrawVideo($player,(New-Object System.Windows.Rect(0,0,640,360))); $dc.Close()
  $bmp=New-Object System.Windows.Media.Imaging.RenderTargetBitmap(640,360,96,96,[System.Windows.Media.PixelFormats]::Pbgra32); $bmp.Render($visual)
  $enc=New-Object System.Windows.Media.Imaging.PngBitmapEncoder; $enc.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($bmp)); $path=Join-Path $outDir ('frame_{0:D3}.png' -f $sec); $fs=[IO.File]::Create($path); $enc.Save($fs); $fs.Dispose()
}
$files=Get-ChildItem $outDir -Filter 'frame_*.png' | Sort-Object Name; $cw=640;$ch=390;$cols=2;$rows=[Math]::Ceiling($files.Count/$cols);$sheet=New-Object System.Drawing.Bitmap ($cw*$cols),($ch*$rows);$g=[System.Drawing.Graphics]::FromImage($sheet);$g.Clear([Drawing.Color]::White);$font=New-Object System.Drawing.Font('Arial',14)
for($i=0;$i -lt $files.Count;$i++){$x=($i%$cols)*$cw;$y=[Math]::Floor($i/$cols)*$ch;$im=[Drawing.Image]::FromFile($files[$i].FullName);$g.DrawImage($im,$x,$y,$cw,360);$g.DrawString(([IO.Path]::GetFileNameWithoutExtension($files[$i].Name)+' s'),$font,[Drawing.Brushes]::Black,$x+6,$y+366);$im.Dispose()}
$sheet.Save('C:\Users\88698\Desktop\1204\output\video\contact_actual.jpg',[Drawing.Imaging.ImageFormat]::Jpeg);$g.Dispose();$sheet.Dispose();$player.Close();Write-Output 'frames extracted'
