import csv
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether

ROOT = Path.cwd()
OUT = ROOT / 'output' / 'pdf'
OUT.mkdir(parents=True, exist_ok=True)
FONT = 'C:/Windows/Fonts/msyh.ttc'
pdfmetrics.registerFont(TTFont('MHei', FONT, subfontIndex=0))
pdfmetrics.registerFont(TTFont('MHeiBold', 'C:/Windows/Fonts/msyhbd.ttc', subfontIndex=0))

GREEN = colors.HexColor('#275C4A')
PALE = colors.HexColor('#EFF4F0')
INK = colors.HexColor('#24352D')
MUTED = colors.HexColor('#66756C')
ORANGE = colors.HexColor('#C57745')

styles = getSampleStyleSheet()
title = ParagraphStyle('CJKTitle', parent=styles['Title'], fontName='MHeiBold', fontSize=19, leading=25, textColor=GREEN, alignment=TA_LEFT, spaceAfter=4)
subtitle = ParagraphStyle('CJKSub', parent=styles['Normal'], fontName='MHei', fontSize=8.5, leading=12, textColor=MUTED, spaceAfter=10)
body = ParagraphStyle('CJKBody', parent=styles['BodyText'], fontName='MHei', fontSize=9, leading=14, textColor=INK, spaceAfter=5, wordWrap='CJK')
heading = ParagraphStyle('CJKHead', parent=styles['Heading2'], fontName='MHeiBold', fontSize=12, leading=16, textColor=GREEN, spaceBefore=7, spaceAfter=5, keepWithNext=True)
cell = ParagraphStyle('CJKCell', parent=body, fontSize=7.2, leading=9.3, spaceAfter=0, wordWrap='CJK')
cell_small = ParagraphStyle('CJKCellSmall', parent=cell, fontSize=6.5, leading=8.1)
th = ParagraphStyle('CJKTh', parent=cell, fontName='MHeiBold', fontSize=7.2, leading=9, textColor=colors.white, alignment=TA_LEFT)
report_cell = ParagraphStyle('ReportCell', parent=body, fontSize=8, leading=11, spaceAfter=0, wordWrap='CJK')

def read_csv(path):
    with open(path, 'r', encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))

def P(text, style=cell):
    text = '' if text is None else str(text)
    return Paragraph(escape(text).replace('\n', '<br/>'), style)

def page_footer(canvas, doc):
    canvas.saveState()
    w, _ = doc.pagesize
    canvas.setStrokeColor(colors.HexColor('#DCE5DF'))
    canvas.setLineWidth(.5)
    canvas.line(doc.leftMargin, 13*mm, w-doc.rightMargin, 13*mm)
    canvas.setFont('MHei', 7)
    canvas.setFillColor(MUTED)
    canvas.drawString(doc.leftMargin, 8*mm, '中央大學校園美食 App｜測試紀錄')
    canvas.drawRightString(w-doc.rightMargin, 8*mm, f'{doc.page}')
    canvas.restoreState()

def make_table_pdf(path, out_name, title_text, subtitle_text, field_specs, widths, small=False):
    rows = read_csv(path)
    doc = SimpleDocTemplate(str(OUT/out_name), pagesize=landscape(A4), rightMargin=11*mm, leftMargin=11*mm, topMargin=12*mm, bottomMargin=18*mm, title=title_text, author='中央大學校園美食 App')
    story = [Paragraph(escape(title_text), title), Paragraph(escape(subtitle_text), subtitle)]
    data = [[P(label, th) for label, _ in field_specs]]
    sty = cell_small if small else cell
    for row in rows:
        data.append([P(row.get(key, ''), sty) for _, key in field_specs])
    table = Table(data, colWidths=[x*mm for x in widths], repeatRows=1, hAlign='LEFT', splitByRow=1, splitInRow=1)
    table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), GREEN), ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('VALIGN', (0,0), (-1,-1), 'TOP'), ('GRID', (0,0), (-1,-1), .35, colors.HexColor('#D8E0DA')),
        ('LEFTPADDING', (0,0), (-1,-1), 4), ('RIGHTPADDING', (0,0), (-1,-1), 4),
        ('TOPPADDING', (0,0), (-1,-1), 4), ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, PALE]),
    ]))
    story.append(table)
    doc.build(story, onFirstPage=page_footer, onLaterPages=page_footer)

student_fields = [
    ('編號','編號'), ('測試項目','測試項目'), ('操作步驟','操作步驟'), ('測試目的','測試目的'),
    ('預期結果','預期結果'), ('測試結果','測試結果'), ('問題備註與實測紀錄','問題備註')
]
make_table_pdf(ROOT/'testing'/'學生操作測試檢核表_測試進度.csv', '學生操作測試檢核表.pdf', '學生操作測試檢核表', '依系統規格 v1.3｜截至 2026-12-14｜操作結果及備註以進度紀錄為準', student_fields, [12,31,46,31,48,21,77], small=False)

tech_fields = [
    ('編號','編號'), ('規格與案例','規格與基礎標準'), ('技術檢核項目','技術檢核項目'),
    ('檢核結果','檢核結果'), ('證據','證據'), ('待辦與重測紀錄','待辦')
]
make_table_pdf(ROOT/'testing'/'AI技術檢核表_測試進度.csv', 'AI技術檢核表.pdf', 'AI 技術檢核表', '依系統規格 v1.3｜含程式檢視、互動實測證據、限制與待辦｜截至 2026-12-14', tech_fields, [10,30,40,28,90,72], small=True)

def report_pdf():
    out = OUT/'系統測試與驗收報告.pdf'
    doc = SimpleDocTemplate(str(out), pagesize=A4, rightMargin=18*mm, leftMargin=18*mm, topMargin=16*mm, bottomMargin=19*mm, title='系統測試與驗收報告', author='中央大學校園美食 App')
    story = [Paragraph('系統測試與驗收報告', title), Paragraph('中央大學校園美食 App｜規格版本 1.3｜測試日期 2026 年 12 月 14 日', subtitle)]
    story += [Paragraph('驗收結論', heading), P('目前結果為「部分符合，待補定位驗收」。學生操作檢核共 23 項：21 項通過、1 項部分通過、1 項未測試，沒有已確認的失敗項目。成功定位尚未驗證；定位不可用時改用中央大學正門的回退行為已觀察到。', body)]
    story += [Paragraph('測試範圍與環境', heading)]
    env = [
      ('規格基準','《中央大學校園美食 App 最終系統規格書》版本 1.3，2026-12-11。'),
      ('測試版本','GitHub Pages：yangyun-66.github.io/1204/；首頁顯示 8 家示範店與 4 家示範優惠。'),
      ('測試方式','桌面瀏覽器實際操作公開頁；沿用進度表既有通過紀錄，本輪補測 S010 與 S013。'),
      ('資料限制','店家及優惠為示範資料。評價使用虛構內容，僅存隔離瀏覽器 localStorage，未同步雲端。'),
    ]
    story.append(make_report_table(['項目','內容'], env, [36*mm, 136*mm]))
    story += [Paragraph('結果摘要', heading)]
    story.append(make_report_table(['狀態','數量','判定'], [
      ('通過','21','符合操作表預期結果，含本輪 Maps 新分頁重測。'),
      ('部分通過','1','S010 回退至正門且清單可用；明確拒絕權限情境尚未單獨確認。'),
      ('未測試','1','S009 成功定位，需由學生本人決定是否提供精確位置權限。'),
      ('失敗','0','沒有已確認的失敗項目，故沒有必須修正的程式缺陷。'),
    ], [30*mm, 18*mm, 122*mm]))
    story += [Paragraph('本輪補測與結果', heading)]
    story.append(make_report_table(['案例','操作與觀察','結果'], [
      ('S010 定位回退','按「使用我的位置」後，頁面回報未授權或無法取得，按鈕恢復，顯示改用中央大學正門，店家清單仍有 8 家。瀏覽器沒有明確拒絕選項，不能區分拒絕與其他定位失敗。','部分通過'),
      ('S013 Google Maps','點轉角麵所詳情的地圖連結，另開標題「Google 地圖」的分頁，搜尋網址包含店名與地址。','通過'),
    ], [32*mm, 116*mm, 24*mm], small=True))
    story += [Paragraph('待辦與驗收限制', heading)]
    bullets = [
      'S009：成功定位與依使用者座標重新排序尚未實測。允許定位會將精確座標提供給公開網頁；需由學生本人決定是否授權。',
      'S010：請在瀏覽器網站權限中明確拒絕定位，再操作一次，確認回退提示及查詢可用。',
      '學生本人仍須自行完成操作檢核；AI 代操作不等於學生驗收。',
      '示範優惠沒有商家核銷；模擬登入不是 Google Authentication；評價僅存在單一瀏覽器。報告不將原型功能視為正式營運驗收。',
    ]
    for b in bullets:
        story.append(P('•  ' + b, body))
    story += [Paragraph('最終判定', heading), P('公開瀏覽、篩選、店家詳情、Maps 新分頁、轉盤、示範優惠券及本機匿名評價流程可判定通過。整體暫列「部分符合」；完成學生本人定位權限驗收與窄螢幕檢查後，再簽核整體驗收。', body)]
    doc.build(story, onFirstPage=page_footer, onLaterPages=page_footer)
    return out

def make_report_table(headers, rows, widths, small=False):
    st = cell_small if small else report_cell
    data = [[P(h, th) for h in headers]]
    for row in rows:
        data.append([P(value, st) for value in row])
    t = Table(data, colWidths=widths, repeatRows=1, hAlign='LEFT', splitByRow=1, splitInRow=1)
    t.setStyle(TableStyle([
        ('BACKGROUND',(0,0),(-1,0),GREEN),('VALIGN',(0,0),(-1,-1),'TOP'),
        ('GRID',(0,0),(-1,-1),.4,colors.HexColor('#D8E0DA')),
        ('LEFTPADDING',(0,0),(-1,-1),5),('RIGHTPADDING',(0,0),(-1,-1),5),
        ('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5),
        ('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,PALE]),
    ]))
    return t

report_pdf()
for f in sorted(OUT.glob('*.pdf')):
    print(f'{f.name}\t{f.stat().st_size}')
