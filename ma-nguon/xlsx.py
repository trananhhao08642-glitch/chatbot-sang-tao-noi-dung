import json
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
d=json.load(open('/tmp/data.json'));wb=Workbook();wb.remove(wb.active)
def sh(n,h,rows,w):
    s=wb.create_sheet(n);s.append(h)
    for r in rows:s.append(["'"+c if isinstance(c,str) and c[:1] in '=+-@' else c for c in r])
    for i,x in enumerate(w):s.column_dimensions[chr(65+i)].width=x
    for c in s[1]:c.font=Font(bold=True,color='FFFFFF');c.fill=PatternFill('solid',fgColor='1F6F78')
    for r in s.iter_rows():
        for c in r:c.alignment=Alignment(wrap_text=True,vertical='top')
    s.freeze_panes='A2';s.auto_filter.ref=s.dimensions
sh('Kho tri thức',['Mã','Nhóm','Tiêu đề','Nội dung','Ví dụ','Loại','Nguồn','Từ khóa'],d['kb'],[12,18,26,70,50,11,50,50])
sh('Câu dạy bot',['Câu','Mục đúng','Ai soạn'],d['ex'],[80,16,22])
sh('Từ đồng nghĩa',['Người dùng gõ','Hiểu là'],d['syn'],[30,30])
sh('Kiểm thử',['Bộ','Câu hỏi','Mục đúng','Bản cũ chọn','Bản cũ','Bản mới chọn','Bản mới','3 mục gần nhất (bản mới)'],d['test'],[28,60,14,14,10,14,10,34])
wb.save('../du-lieu-chatbot.xlsx');print([ (s.title,s.max_row-1) for s in wb])
