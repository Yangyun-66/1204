from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from pathlib import Path

OUT = Path('系統測試與驗收報告.docx')

def shade(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:fill'), fill)
    tc_pr.append(shd)

def set_cell_text(cell, text, bold=False, color=None, size=9):
    cell.text = ''
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(0)
    r = p.add_run(str(text))
    r.bold = bold
    r.font.name = 'Microsoft JhengHei'
    r._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'), 'Microsoft JhengHei')
    r.font.size = Pt(size)
    if color:
        r.font.color.rgb = RGBColor.from_string(color)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER

def setup_table(table, widths=None):
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = 'Table Grid'
    table.autofit = False
    if widths:
        for row in table.rows:
            for i, width in enumerate(widths):
                row.cells[i].width = Inches(width)
    for row in table.rows:
        for cell in row.cells:
            cell.margin_top = Inches(.04)
            cell.margin_bottom = Inches(.04)
            cell.margin_left = Inches(.07)
            cell.margin_right = Inches(.07)

def add_table(doc, headers, rows, widths=None, font_size=9):
    table = doc.add_table(rows=1, cols=len(headers))
    setup_table(table, widths)
    for i, h in enumerate(headers):
        set_cell_text(table.rows[0].cells[i], h, True, 'FFFFFF', font_size)
        shade(table.rows[0].cells[i], '275C4A')
    for row in rows:
        cells = table.add_row().cells
        for i, val in enumerate(row):
            set_cell_text(cells[i], val, size=font_size)
            if len(table.rows) % 2 == 0:
                shade(cells[i], 'F1F5F1')
        if widths:
            for i, width in enumerate(widths):
                cells[i].width = Inches(width)
    doc.add_paragraph().paragraph_format.space_after = Pt(1)
    return table

doc = Document()
sec = doc.sections[0]
sec.top_margin = Inches(.62)
sec.bottom_margin = Inches(.62)
sec.left_margin = Inches(.7)
sec.right_margin = Inches(.7)

styles = doc.styles
for name in ['Normal', 'Title', 'Heading 1', 'Heading 2']:
    styles[name].font.name = 'Microsoft JhengHei'
    styles[name]._element.rPr.rFonts.set(qn('w:eastAsia'), 'Microsoft JhengHei')
styles['Normal'].font.size = Pt(10)
styles['Normal'].paragraph_format.space_after = Pt(5)
styles['Title'].font.size = Pt(25)
styles['Title'].font.bold = True
styles['Title'].font.color.rgb = RGBColor(39, 79, 63)
styles['Heading 1'].font.size = Pt(16)
styles['Heading 1'].font.bold = True
styles['Heading 1'].font.color.rgb = RGBColor(39, 92, 74)
styles['Heading 2'].font.size = Pt(12)
styles['Heading 2'].font.bold = True
styles['Heading 2'].font.color.rgb = RGBColor(48, 89, 72)

p = doc.add_paragraph(style='Title')
p.add_run('系統測試與驗收報告')
p = doc.add_paragraph()
p.paragraph_format.space_after = Pt(9)
r = p.add_run('中央大學校園美食 App｜規格版本 1.3｜測試日期 2026 年 12 月 14 日')
r.font.name = 'Microsoft JhengHei'
r._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'), 'Microsoft JhengHei')
r.font.size = Pt(10)
r.font.color.rgb = RGBColor(95, 108, 99)

doc.add_heading('驗收結論', level=1)
p = doc.add_paragraph()
p.add_run('目前結果為「部分符合，待補定位驗收」。').bold = True
p.add_run('學生操作檢核共 23 項：21 項通過、1 項部分通過、1 項未測試，沒有已確認的失敗項目。已完成的核心查詢、優惠券、匿名評價與轉盤流程符合本次可觀察的預期。成功定位尚未驗證；定位失敗／未授權時的正門回退已觀察到，但此測試環境無法區分明確拒絕與其他定位失敗。')

doc.add_heading('測試範圍與環境', level=1)
add_table(doc, ['項目', '內容'], [
    ('規格基準', '《中央大學校園美食 App 最終系統規格書》版本 1.3，2026-12-11。'),
    ('測試版本', 'GitHub Pages：https://yangyun-66.github.io/1204/；首頁顯示 8 家示範店及 4 家示範優惠。'),
    ('測試方式', '桌面瀏覽器實際操作公開頁；比對操作檢核表預期結果。先前記錄的通過項目沿用其測試進度，本輪補測 S010、S013。'),
    ('資料限制', '店家與優惠為示範資料；評價測試使用虛構內容，存於隔離瀏覽器 localStorage，沒有雲端同步。'),
], [1.35, 5.85], 9)

doc.add_heading('測試結果摘要', level=1)
add_table(doc, ['狀態', '數量', '判定'], [
    ('通過', '21', '符合檢核表預期結果；含本輪確認可開啟 Maps 新分頁。'),
    ('部分通過', '1', 'S010 回退至中央大學正門且清單可用；明確拒絕權限情境尚未單獨確認。'),
    ('未測試', '1', 'S009 成功定位；需由學生本人決定是否授予精確位置權限並驗收排序。'),
    ('失敗', '0', '沒有項目記為失敗；因此沒有需先修正程式的失敗項目。'),
], [1.15, .7, 5.35], 9)

doc.add_heading('本輪補測與結果', level=1)
add_table(doc, ['案例', '操作與觀察', '結果'], [
    ('S010 定位回退', '點選「使用我的位置」。頁面回報未授權或無法取得，恢復按鈕並顯示「已使用中央大學正門位置」，附近店家仍顯示 8 家。瀏覽器沒有呈現明確拒絕選項，故無法分辨拒絕與定位不可用。', '部分通過'),
    ('S013 Google Maps', '從轉角麵所詳情點選地圖連結；另開一個標題為「Google 地圖」的分頁，搜尋 URL 同時包含店名及地址。', '通過'),
], [1.2, 5.2, .8], 8.5)

doc.add_heading('完整學生操作項目結果', level=1)
rows = [
('S001', '確認測試版本', '通過'), ('S002', '免登入瀏覽店家', '通過'), ('S003', '篩選 80 元以下', '通過'),
('S004', '篩選 81 至 150 元', '通過'), ('S005', '篩選 151 元以上', '通過'), ('S006', '複選餐點類型', '通過'),
('S007', '篩選目前營業中', '通過'), ('S008', '清除篩選條件', '通過'), ('S009', '允許裝置定位', '未測試'),
('S010', '拒絕裝置定位', '部分通過'), ('S011', '篩選無結果', '通過'), ('S012', '查看店家詳情', '通過'),
('S013', '開啟地圖連結', '通過'), ('S014', '轉盤啟用條件', '通過'), ('S015', '轉盤抽選合格店家', '通過'),
('S016', '重轉與關閉轉盤', '通過'), ('S017', '瀏覽學生證優惠專區', '通過'), ('S018', '出示與收起數位優惠券', '通過'),
('S019', '送出匿名標籤評價', '通過'), ('S020', '評價至少選一個標籤', '通過'), ('S021', '評價標籤數量上限', '通過'),
('S022', '評價在同一瀏覽器保存', '通過'), ('S023', '窄螢幕操作', '通過'),
]
add_table(doc, ['編號', '測試項目', '結果'], rows, [0.75, 4.9, 1.55], 8.5)

doc.add_heading('缺口、風險與處理建議', level=1)
for title, body in [
    ('S009 成功定位未測', '尚未在有明確授權提示的使用者瀏覽器驗證定位成功後距離排序。成功定位會把精確座標交給目前網站頁面；需由學生本人決定是否允許，再記錄是否重新排序。程式規格要求座標只留在當次頁面記憶體。'),
    ('S010 明確拒絕情境待確認', '本輪觀察到定位不可用時的正門回退，但瀏覽器未提供明確拒絕動作。由使用者在瀏覽器網站權限中拒絕後，再按定位按鈕確認同一回退提示。'),
    ('學生本人驗收仍待進行', 'AI 代操作不代表學生驗收。學生仍需自行完成學生操作表，尤其定位授權、窄螢幕可用性及其實際裝置體驗。'),
    ('示範版範圍', '模擬登入不是實際 Google 驗證，優惠碼沒有商家核銷，評價只在目前瀏覽器保存。此報告不把這些示範流程當作正式雲端或營運驗收。'),
]:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(4)
    p.add_run(title + '：').bold = True
    p.add_run(body)

doc.add_heading('驗收判定', level=1)
p = doc.add_paragraph('依目前記錄，公開瀏覽、篩選、店家詳情、Maps 新分頁、轉盤、示範優惠券及本機匿名評價流程可判定通過。整體系統暫列「部分符合」；完成學生本人定位權限驗收並確認窄螢幕操作後，再簽核整體驗收。沒有本輪需要修正的已確認程式缺陷。')

footer = sec.footer.paragraphs[0]
footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
fr = footer.add_run('中央大學校園美食 App｜測試與驗收')
fr.font.name = 'Microsoft JhengHei'
fr._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'), 'Microsoft JhengHei')
fr.font.size = Pt(8)
fr.font.color.rgb = RGBColor(125, 135, 128)

doc.save(OUT)
print(OUT.resolve())
