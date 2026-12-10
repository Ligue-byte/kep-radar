Add-Type -AssemblyName System.Drawing
$data = Get-Content -Raw -LiteralPath "$PSScriptRoot/data.json" | ConvertFrom-Json
$bitmap = [System.Drawing.Bitmap]::new(1800,780)
$g = [System.Drawing.Graphics]::FromImage($bitmap)
$g.Clear([System.Drawing.Color]::White)
$g.SmoothingMode = 'AntiAlias'
$g.TextRenderingHint = 'AntiAliasGridFit'
function Rect($color,$x,$y,$w,$h) {
 $b=[System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($color)); $g.FillRectangle($b,[single]$x,[single]$y,[single]$w,[single]$h);$b.Dispose()
}
function Text($value,$x,$y,$size=18,$bold=$false,$color='#123D55') {
 $style=if($bold){[System.Drawing.FontStyle]::Bold}else{[System.Drawing.FontStyle]::Regular}
 $font=[System.Drawing.Font]::new('Arial',[single]$size,$style,[System.Drawing.GraphicsUnit]::Pixel)
 $brush=[System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($color))
 $g.DrawString([string]$value,$font,$brush,[single]$x,[single]$y);$font.Dispose();$brush.Dispose()
}
Text 'СТРУКТУРА РЫНКА' 64 48 18 $true '#FB6B2B'
Text 'Какие сегменты обеспечили рост рынка' 64 88 46 $true
$colors=@('#839FB3','#DE9C3F','#255E70')
$labels=@($data.period.previous,$data.period.current)
$totals=@($data.overview.previous.total,$data.overview.current.total)
$culture=[System.Globalization.CultureInfo]::GetCultureInfo('ru-RU')
$yoy=($totals[1]/$totals[0]-1)*100
$delta=($totals[1]-$totals[0])/1000000
for($row=0;$row -lt 2;$row++) {
 $y=202+$row*190
 Text $labels[$row] 64 ($y+8) 20 $true
 Text 'Итого' 64 ($y+82) 18 $false '#727980'
 $totalLine=($totals[$row]/1000000).ToString('F3',$culture)+' млн'
 if($row -eq 1){$totalLine+=' · +'+$yoy.ToString('F1',$culture)+'%'}
 Text $totalLine 64 ($y+113) 18 $true
 if($row -eq 1){Text ('+'+$delta.ToString('F3',$culture)+' млн') 64 ($y+143) 17 $true}
 $x=340
 for($i=0;$i -lt 3;$i++){
  $segment=$data.structure.segments[$i]
  $s=if($row -eq 0){$segment.previous}else{$segment.current}
  $w=1396*$s.share/100
  Rect $colors[$i] $x $y $w 64
  $percent=$s.share.ToString('F1',$culture)+'%'
  Text $percent ($x+$w/2-29) ($y+20) 21 $true '#FFFFFF'
  $lx=340+$i*465
  Rect $colors[$i] $lx ($y+88) 11 11
  $name=$segment.name
  if($i -eq 1){$name+='  ⓘ'}
  Text $name ($lx+24) ($y+82) 18 $false '#727980'
  $volume=$s.volume
  if($row -eq 1){$volume+=' · '+$segment.growth}
  Text $volume ($lx+24) ($y+113) 18 $true
  if($row -eq 1){Text $segment.change ($lx+24) ($y+143) 17 $true}
  $x+=$w
 }
}
Rect '#FFF2E9' 64 615 1672 118
Rect '#FB6B2B' 64 615 6 118
Text 'ИИТ / Госключ обеспечил около 66% всего прироста рынка. Рынок коммерческих УЦ добавил 650 тыс.' 96 642 22 $true
Text 'сертификатов и вырос на 11,4%. Его доля во всём рынке снизилась с 38,3% до 35,9%.' 96 677 22 $true
$bitmap.Save("$PSScriptRoot/proposal.png",[System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose();$bitmap.Dispose()
