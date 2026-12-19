from datetime import date
from pathlib import Path

from docx import Document
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
OUTPUT = DOCS / "软件设计与开发文档.docx"

TEAL = "0D5C54"
TEAL_LIGHT = "EAF3EF"
AMBER = "A86A18"
INK = "263A36"
MUTED = "66756F"
PAPER = "F7F4EC"
WHITE = "FFFFFF"
TABLE_HEADER = "0D5C54"
TABLE_ALT = "F5F1E7"

doc = Document()

# Page setup
section = doc.sections[0]
section.page_width = Cm(21.0)
section.page_height = Cm(29.7)
section.top_margin = Cm(2.2)
section.bottom_margin = Cm(2.0)
section.left_margin = Cm(2.2)
section.right_margin = Cm(2.2)
section.header_distance = Cm(1.0)
section.footer_distance = Cm(1.0)

# Default styles
normal = doc.styles["Normal"]
normal.font.name = "宋体"
normal.font.size = Pt(10.5)
normal.font.color.rgb = RGBColor.from_string(INK)
normal.paragraph_format.line_spacing = 1.35
normal.paragraph_format.space_after = Pt(5)
normal._element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), "宋体")

for style_name, size, color, before, after in [
    ("Heading 1", 16, TEAL, 16, 8),
    ("Heading 2", 12.5, TEAL, 12, 5),
    ("Heading 3", 10.8, INK, 9, 3),
]:
    style = doc.styles[style_name]
    style.font.name = "微软雅黑"
    style.font.size = Pt(size)
    style.font.bold = True
    style.font.color.rgb = RGBColor.from_string(color)
    style.paragraph_format.space_before = Pt(before)
    style.paragraph_format.space_after = Pt(after)
    style.paragraph_format.keep_with_next = True
    style._element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), "微软雅黑")

# Core properties
doc.core_properties.title = "格物 · 大学物理实验工作台 软件设计与开发文档"
doc.core_properties.subject = "软件设计、需求说明、功能阐述与 AI 工具使用说明"
doc.core_properties.author = "项目组（AI 辅助整理）"
doc.core_properties.keywords = "大学物理实验; Next.js; 静态站点; GitHub Pages; AI 辅助开发"
doc.core_properties.comments = "依据项目源码、教材与部署记录整理。"
doc.core_properties.category = "软件工程文档"
doc.core_properties.language = "zh-CN"


# ---------- helpers ----------
def set_run_font(run, face="宋体", size=10.5, bold=False, color=None, italic=False):
    run.font.name = face
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    if color:
        run.font.color.rgb = RGBColor.from_string(color)
    run._element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), face)


def para(text="", size=10.5, bold=False, color=INK, align=None, space_after=5, indent=None):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(space_after)
    if align is not None:
        p.alignment = align
    if indent is not None:
        p.paragraph_format.left_indent = Cm(indent)
    run = p.add_run(text)
    set_run_font(run, "宋体", size, bold, color)
    return p


def bullet(text, level=0):
    style = "List Bullet" if level == 0 else "List Bullet 2"
    p = doc.add_paragraph(style=style)
    p.paragraph_format.space_after = Pt(3)
    run = p.add_run(text)
    set_run_font(run, "宋体", 10.3, False, INK)


_numbering = 0


def reset_numbering():
    global _numbering
    _numbering = 0


def numbered(text):
    global _numbering
    _numbering += 1
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.left_indent = Cm(0.75)
    p.paragraph_format.first_line_indent = Cm(-0.4)
    run = p.add_run(f"{_numbering}. {text}")
    set_run_font(run, "宋体", 10.3, False, INK)


def page_break():
    doc.add_page_break()


def add_bottom_border(paragraph, color=TEAL, size="6", space="4"):
    p_pr = paragraph._p.get_or_add_pPr()
    p_bdr = p_pr.find(qn("w:pBdr"))
    if p_bdr is None:
        p_bdr = OxmlElement("w:pBdr")
        p_pr.append(p_bdr)
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), size)
    bottom.set(qn("w:space"), space)
    bottom.set(qn("w:color"), color)
    p_bdr.append(bottom)


def shade(cell, color):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), color)


def set_cell_margins(cell, top=80, start=100, bottom=80, end=100):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for margin, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{margin}"))
        if node is None:
            node = OxmlElement(f"w:{margin}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def cell_text(cell, text, size=9, bold=False, color=INK, align=WD_ALIGN_PARAGRAPH.LEFT, face="宋体"):
    cell.text = ""
    p = cell.paragraphs[0]
    p.alignment = align
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.15
    lines = str(text).split("\n")
    for index, line in enumerate(lines):
        if index:
            p.add_run().add_break()
        run = p.add_run(line)
        set_run_font(run, face, size, bold, color)


def add_table(headers, rows, widths, font_size=8.8, first_col_bold=False, align_center_cols=None):
    table = doc.add_table(rows=1, cols=len(headers) if headers else len(widths))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    table.style = "Table Grid"
    if headers:
        hdr = table.rows[0]
        # repeat header row
        tr_pr = hdr._tr.get_or_add_trPr()
        tbl_header = OxmlElement("w:tblHeader")
        tbl_header.set(qn("w:val"), "true")
        tr_pr.append(tbl_header)
        cant_split_header = OxmlElement("w:cantSplit")
        cant_split_header.set(qn("w:val"), "true")
        tr_pr.append(cant_split_header)
        for index, header in enumerate(headers):
            cell = hdr.cells[index]
            cell.width = Cm(widths[index])
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            shade(cell, TABLE_HEADER)
            set_cell_margins(cell)
            cell_text(cell, header, font_size, True, WHITE, WD_ALIGN_PARAGRAPH.CENTER, "微软雅黑")
        body_rows = rows
    else:
        body_rows = rows
    for row_index, row in enumerate(body_rows):
        new_row = table.add_row()
        row_pr = new_row._tr.get_or_add_trPr()
        cant_split = OxmlElement("w:cantSplit")
        cant_split.set(qn("w:val"), "true")
        row_pr.append(cant_split)
        cells = new_row.cells
        for index, value in enumerate(row):
            cell = cells[index]
            cell.width = Cm(widths[index])
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            set_cell_margins(cell)
            if row_index % 2 == 1:
                shade(cell, TABLE_ALT)
            alignment = WD_ALIGN_PARAGRAPH.LEFT
            if align_center_cols and index in align_center_cols:
                alignment = WD_ALIGN_PARAGRAPH.CENTER
            cell_text(
                cell,
                value,
                font_size,
                first_col_bold and index == 0,
                INK,
                alignment,
            )
    # Set column widths at both table and cell levels.
    for index, width in enumerate(widths):
        for cell in table.columns[index].cells:
            cell.width = Cm(width)
    return table


def add_caption(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(3)
    p.paragraph_format.space_after = Pt(10)
    run = p.add_run(text)
    set_run_font(run, "宋体", 9, False, MUTED)


def add_image(path, width_cm, caption):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(2)
    p.add_run().add_picture(str(path), width=Cm(width_cm))
    add_caption(caption)


def callout(title, body, fill="F4EFE2", title_color=AMBER):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    table.style = "Table Grid"
    cell = table.rows[0].cells[0]
    cell.width = Cm(16.4)
    shade(cell, fill)
    set_cell_margins(cell, top=120, start=160, bottom=120, end=160)
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(3)
    run = p.add_run(title)
    set_run_font(run, "微软雅黑", 9.5, True, title_color)
    p2 = cell.add_paragraph()
    p2.paragraph_format.space_after = Pt(0)
    run2 = p2.add_run(body)
    set_run_font(run2, "宋体", 9.4, False, INK)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)


def code_block(text):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    table.style = "Table Grid"
    cell = table.rows[0].cells[0]
    cell.width = Cm(16.4)
    shade(cell, "F3F5F2")
    set_cell_margins(cell, top=100, start=140, bottom=100, end=140)
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.0
    for index, line in enumerate(text.split("\n")):
        if index:
            p.add_run().add_break()
        run = p.add_run(line)
        set_run_font(run, "Consolas", 8.4, False, INK)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)


def toc_entry(number, title, note=""):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.left_indent = Cm(0.2)
    run = p.add_run(f"{number}  {title}")
    set_run_font(run, "微软雅黑", 10.4, True, TEAL)
    if note:
        run2 = p.add_run(f"    {note}")
        set_run_font(run2, "宋体", 9, False, MUTED)


# Header / footer
section.different_first_page_header_footer = True
header = section.header
header.is_linked_to_previous = False
hp = header.paragraphs[0]
hp.alignment = WD_ALIGN_PARAGRAPH.LEFT
hr = hp.add_run("格物 · 大学物理实验工作台    |    软件设计与开发文档")
set_run_font(hr, "微软雅黑", 8, False, MUTED)
add_bottom_border(hp, color="C9BFAA", size="4")

footer = section.footer
footer.is_linked_to_previous = False
fp = footer.paragraphs[0]
fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
r1 = fp.add_run("第 ")
set_run_font(r1, "宋体", 8.5, False, MUTED)
fld_begin = OxmlElement("w:fldChar")
fld_begin.set(qn("w:fldCharType"), "begin")
instr = OxmlElement("w:instrText")
instr.set(qn("xml:space"), "preserve")
instr.text = "PAGE"
fld_end = OxmlElement("w:fldChar")
fld_end.set(qn("w:fldCharType"), "end")
run_page = fp.add_run()
fld_sep = OxmlElement("w:fldChar")
fld_sep.set(qn("w:fldCharType"), "separate")
fld_end = OxmlElement("w:fldChar")
fld_end.set(qn("w:fldCharType"), "end")
run_page._r.append(fld_begin)
run_page._r.append(instr)
run_page._r.append(fld_sep)
run_page._r.append(fld_end)
r2 = fp.add_run(" 页")
set_run_font(r2, "宋体", 8.5, False, MUTED)

# ---------- cover ----------
doc.add_paragraph()

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.LEFT
r = p.add_run("SOFTWARE DESIGN & DEVELOPMENT DOCUMENT")
set_run_font(r, "Consolas", 9, True, AMBER)
p.paragraph_format.space_after = Pt(8)

p = doc.add_paragraph()
p.paragraph_format.space_after = Pt(4)
r = p.add_run("格物 · 大学物理实验工作台")
set_run_font(r, "微软雅黑", 22, True, TEAL)

p = doc.add_paragraph()
p.paragraph_format.space_after = Pt(2)
r = p.add_run("软件设计与开发文档")
set_run_font(r, "微软雅黑", 28, True, INK)

p = doc.add_paragraph()
p.paragraph_format.space_after = Pt(10)
r = p.add_run("需求说明 · 功能阐述 · 系统设计 · AI 工具使用说明")
set_run_font(r, "宋体", 11, False, MUTED)

# accent rule
rule = doc.add_paragraph()
rule.paragraph_format.space_after = Pt(10)
add_bottom_border(rule, color=TEAL, size="18")

add_image(DOCS / "design-home.png", 11.4, "图 0-1  系统首页（静态发布版）")

add_table(
    None,
    [
        ["项目名称", "格物 · 大学物理实验工作台"],
        ["文档版本", "v1.0（静态发布版）"],
        ["软件形态", "纯静态 Web 应用（Next.js 静态导出）"],
        ["在线地址", "https://sky200746219.github.io/physics-lab/"],
        ["代码仓库", "https://github.com/sky200746219/physics-lab"],
        ["编制日期", "2026 年 12 月 20 日"],
    ],
    [3.4, 12.8],
    font_size=9.2,
    first_col_bold=True,
)

page_break()

# ---------- front matter ----------
doc.add_heading("文档信息与修订记录", level=1)
para(
    "本文档描述“格物 · 大学物理实验工作台”的需求、总体设计、功能、计算模型、数据存储、测试验证、部署方式以及 AI 工具使用边界。文档与仓库 main 分支的静态发布版对应。"
)

doc.add_heading("修订记录", level=2)
add_table(
    ["版本", "日期", "主要变更", "状态"],
    [
        ["v0.1", "2026-12-16", "完成多用户架构、首页与首批实验页面，验证 SQLite 与账号流程。", "初稿"],
        ["v0.2", "2026-12-19", "完成 8 个实验；按部署约束改为纯静态站点并上线 GitHub Pages。", "迭代"],
        ["v1.0", "2026-12-20", "补充需求、架构、测试、部署与 AI 工具使用说明，形成正式文档。", "定稿"],
    ],
    [1.5, 2.4, 10.3, 2.0],
    font_size=8.8,
    align_center_cols={0, 1, 3},
)

doc.add_heading("摘要", level=2)
para(
    "本系统面向大学物理实验课程，把实验介绍、操作步骤、公式与数据表、拟合图表和误差分析整合到同一网页。系统采用 Next.js 15 App Router、React 19 与 TypeScript 实现，最终构建为纯静态站点；用户在浏览器中输入测量数据，页面即时计算并生成图表，草稿保存在浏览器 localStorage 中。当前已实现 8 个实验，部署在 GitHub Pages 上，无需自购服务器或域名。项目开发过程中使用 AI 编程助手辅助教材解析、代码生成、测试和文档整理，并通过类型检查、静态构建、浏览器测试与线上访问验证。"
)
p = doc.add_paragraph()
r = p.add_run("关键词：")
set_run_font(r, "微软雅黑", 9.3, True, TEAL)
r2 = p.add_run("大学物理实验；Next.js；静态站点；GitHub Pages；AI 辅助开发")
set_run_font(r2, "宋体", 9.5, False, INK)

callout(
    "文档声明",
    "本文档在项目源码、教材扫描页与部署记录基础上，由 AI 编程助手辅助整理，项目负责人应结合课程要求进行最终审核。文档中的示例数据用于演示计算流程，不代表真实实验测量结果，不应直接作为实验报告数据提交。",
)

page_break()
doc.add_heading("目录", level=1)
toc = [
    ("1", "项目概述", "背景、目标、范围与成果"),
    ("2", "需求说明", "角色、场景、功能与非功能需求"),
    ("3", "总体设计", "架构、技术栈、路由与数据流"),
    ("4", "功能阐述", "八个实验与通用交互"),
    ("5", "实验计算模型", "公式、单位与误差分析"),
    ("6", "数据结构与存储设计", "localStorage 与演进说明"),
    ("7", "系统实现", "核心模块与代码组织"),
    ("8", "测试与验证", "构建、浏览器与线上验证"),
    ("9", "AI 工具使用说明", "工具、阶段、提示词与验收"),
    ("10", "部署与运维", "GitHub Pages 与本地预览"),
    ("11", "安全、隐私与合规", "静态安全边界"),
    ("12", "项目进度与版本", "开发阶段与里程碑"),
    ("13", "存在问题与后续计划", "已知限制与路线图"),
    ("14", "结论", "总结"),
    ("附录", "附录 A–C", "来源映射、文件清单、AI 提示词记录"),
]
for number, title, note in toc:
    toc_entry(number, title, note)

page_break()

# ---------- 1 ----------
doc.add_heading("1  项目概述", level=1)
doc.add_heading("1.1  项目背景", level=2)
para(
    "大学物理实验学习通常包含四个彼此关联的环节：理解实验原理、按步骤完成操作、处理原始数据、分析误差并写出结论。传统实验资料以教材和纸质报告为主，学生往往需要在教材、公式、计算器和实验报告模板之间来回切换；数据改变后，拟合结果、误差和图表也要重新计算。"
)
para(
    "本项目希望把“读、算、析”放在同一页面：每个实验先给出实验介绍和步骤，再提供可直接录入数据的表格，计算和图形随输入实时更新，最后给出误差分析与思考题。页面采用统一结构，既方便学生自学，也方便后续逐个补充实验。"
)

doc.add_heading("1.2  建设目标", level=2)
bullet("以统一的四段式结构呈现实验：实验介绍、实验步骤、公式与数据计算、误差分析。")
bullet("用可编辑表格承载原始数据，输入后即时得到计算结果、拟合曲线和不确定度。")
bullet("把公式、单位、有效数字和误差来源放在同一上下文中，降低手算与代公式的错误。")
bullet("采用静态站点形态，部署成本为零，不需要服务器、数据库或内网穿透。")
bullet("保持代码可扩展：新增实验只需增加计算模块、工作台组件、示意图和页面入口。")
bullet("记录 AI 工具在开发中的使用范围、生成物与验收方式，保证过程可追溯。")

doc.add_heading("1.3  项目范围", level=2)
para(
    "当前版本覆盖 8 个大学物理实验：霍尔效应测磁场、拉伸法测金属丝弹性模量、牛顿环、分光计测玻璃折射率、旋转液体测重力加速度、示波器基础测量、光栅常数测定、光电效应测普朗克常量。每个实验均包含介绍、步骤、计算和误差分析四个部分。"
)
para(
    "当前版本不包含：实验仪器的真实数据采集、教师管理后台、在线提交与批改、云端账号同步、支付和移动原生应用。网站定位是学习与数据处理工具，不替代真实的实验操作和教师指导。"
)

doc.add_heading("1.4  交付形态", level=2)
add_table(
    ["交付项", "内容", "位置"],
    [
        ["在线站点", "8 个实验的静态页面，支持桌面与手机访问", "https://sky200746219.github.io/physics-lab/"],
        ["源代码", "Next.js 静态站点、计算模块、组件与样式", "https://github.com/sky200746219/physics-lab"],
        ["自动部署", "GitHub Actions 构建并发布到 GitHub Pages", ".github/workflows/deploy.yml"],
        ["项目文档", "本设计与开发文档、README、页面截图", "docs/、README.md"],
    ],
    [2.2, 9.8, 4.4],
    font_size=8.8,
    first_col_bold=True,
)

doc.add_heading("1.5  当前成果概览", level=2)
add_table(
    ["维度", "完成情况"],
    [
        ["实验数量", "8 个完整实验页面，均包含介绍、步骤、计算、误差分析四段"],
        ["数据录入", "8 套交互式数据表；支持填写、清空、填入示例和即时重算"],
        ["计算能力", "平均值、标准差、最小二乘拟合、不确定度、百分误差与单位换算"],
        ["可视化", "自绘 SVG 拟合图、对比图、柱状图；不依赖第三方图表库"],
        ["本地保存", "按实验分别写入浏览器 localStorage，刷新后可恢复"],
        ["响应式", "桌面 1440 px 与手机 390 px 已验证；宽表格支持横向滚动"],
        ["上线状态", "GitHub Pages 已发布，HTTPS 已启用，首页与实验页返回 200"],
    ],
    [3.2, 13.2],
    font_size=9.0,
    first_col_bold=True,
)

doc.add_heading("1.6  系统界面", level=2)
para(
    "首页采用深青绿色主视觉与米白色内容卡片，顶部为品牌、实验导航和静态站点提示；中部为 8 个实验入口；底部说明系统能力与本地保存方式。"
)
add_image(DOCS / "design-home.png", 14.6, "图 1-1  系统首页（含 8 个实验入口）")

# ---------- 2 ----------
doc.add_heading("2  需求说明", level=1)
doc.add_heading("2.1  需求来源与演进", level=2)
para(
    "最初的需求是建设一个大学物理实验学习与计算网站：主页能选择实验，子页面包含实验介绍、实验步骤、可输入并计算结果的公式表格，以及实验数据的误差分析，实验可以逐个补全。最初还考虑过使用 MySQL 存储数据，并支持多人使用。"
)
para(
    "随着实验数量增加和部署条件明确，需求发生了两次重要调整。第一，先采用 Next.js + SQLite + 邮箱登录的多用户方案，验证了注册、会话隔离和按账号保存；第二，为了满足“不购买服务器、不购买域名、不做内网穿透”的公开访问要求，最终改为纯静态站点，移除登录和数据库，实验数据保存在浏览器本地。当前版本保留的是“学习 + 计算 + 本地草稿”的核心价值。"
)

doc.add_heading("2.2  用户角色", level=2)
add_table(
    ["角色", "说明", "主要权限"],
    [
        ["学习者 / 访问者", "浏览器访问站点、阅读实验、填写并查看结果", "查看所有实验，修改本地数据，恢复本机草稿"],
        ["维护者", "课程教师、助教或开发者", "维护内容、公式、示例数据，执行构建与发布"],
    ],
    [3.4, 7.6, 5.4],
    font_size=8.9,
    first_col_bold=True,
)
para("系统不设置管理员后台，也不区分登录用户；所有页面公开访问。")

doc.add_heading("2.3  典型使用场景", level=2)
add_table(
    ["编号", "场景", "用户操作", "系统响应"],
    [
        ["UC-01", "选择实验", "在首页点击实验卡片或导航", "进入对应实验页，加载默认/本地草稿数据"],
        ["UC-02", "学习实验", "阅读实验介绍、原理图和步骤", "展示实验背景、仪器、原理、步骤与来源"],
        ["UC-03", "录入数据", "在表格中输入或修改读数", "即时计算并刷新结果卡片、图表和误差分析"],
        ["UC-04", "查看误差", "查看拟合图、指标和误差表", "显示斜率、截距、R²、不确定度、误差来源和思考题"],
        ["UC-05", "恢复草稿", "刷新页面或重新打开浏览器", "从 localStorage 恢复上次未清空的草稿"],
        ["UC-06", "维护发布", "修改代码后推送到 GitHub main", "GitHub Actions 自动构建并部署到 Pages"],
    ],
    [1.3, 3.0, 5.2, 6.9],
    font_size=8.6,
)

doc.add_heading("2.4  功能需求", level=2)
add_table(
    ["编号", "需求说明", "验收要点"],
    [
        ["FR-01", "首页提供实验选择菜单与实验库入口", "首页显示 8 个实验卡片；点击后进入对应实验页"],
        ["FR-02", "每个实验包含介绍、步骤、计算、误差分析四段", "页面存在 01–04 四个锚点区块，侧栏目录可跳转"],
        ["FR-03", "公式以可读方式呈现", "公式、变量、单位和适用条件可见；关键公式有编号或说明"],
        ["FR-04", "原始数据以表格录入", "表格可编辑；缺少数据时显示缺项提示，不产生错误结果"],
        ["FR-05", "结果随输入即时计算", "修改单元格后，计算值、图表和误差文本同步变化"],
        ["FR-06", "提供拟合、不确定度或相对误差分析", "每页至少包含一种定量误差/拟合结果，并给出误差来源"],
        ["FR-07", "支持示例数据与清空", "一键填入示例；一键清空读数；不破坏全局状态"],
        ["FR-08", "本地草稿保存与恢复", "编辑后刷新页面，数据从 localStorage 恢复"],
        ["FR-09", "响应式布局和宽表格滚动", "手机 390 px 无页面级横向溢出；宽表格在容器内滚动"],
        ["FR-10", "静态部署，无后端依赖", "构建产物为 out/；GitHub Pages 可访问；无 API 请求"],
        ["FR-11", "支持逐个补充实验", "新增实验只需增加计算层、工作台、示意图和页面入口"],
    ],
    [1.3, 8.4, 6.7],
    font_size=8.4,
)

doc.add_heading("2.5  非功能需求", level=2)
add_table(
    ["编号", "类别", "要求"],
    [
        ["NFR-01", "可部署性", "静态导出，可部署到 GitHub Pages / Cloudflare Pages / Netlify / 任意静态空间"],
        ["NFR-02", "隐私", "不上传用户数据，不使用第三方统计或追踪脚本"],
        ["NFR-03", "性能", "页面以静态资源为主；交互计算在浏览器本地完成，无运行时网络请求"],
        ["NFR-04", "兼容性", "支持现代 Chrome / Edge / Firefox / Safari；移动端可查看和录入"],
        ["NFR-05", "可维护性", "TypeScript strict；计算逻辑集中在 lib/；每个实验遵循相同组织结构"],
        ["NFR-06", "准确性", "公式、单位和变量命名与教材一致；提供示例数据和来源页码"],
        ["NFR-07", "可用性", "关键输入带 aria-label；错误和缺项提示明确；表格支持键盘输入"],
        ["NFR-08", "可追溯性", "页面标注教材页范围；文档记录 AI 使用范围和验收流程"],
    ],
    [1.3, 2.4, 12.7],
    font_size=8.6,
)

doc.add_heading("2.6  需求变更记录", level=2)
add_table(
    ["阶段", "原需求 / 实现", "变更后", "原因与影响"],
    [
        ["多用户阶段", "Next.js API + SQLite + 邮箱登录 + 按账号保存", "保留为历史方案", "验证了账号与数据隔离，但需要常驻服务与持久磁盘"],
        ["公开访问阶段", "需要服务器、域名或内网穿透", "纯静态 + GitHub Pages", "满足不购买服务器/域名、不做内网穿透的约束"],
        ["数据保存", "服务器数据库", "浏览器 localStorage", "删除 API、认证、数据库代码；数据改为单设备保存"],
        ["实验内容", "逐个实验补全", "8 个实验完成", "统一四段式结构与组件模式，便于继续扩展"],
    ],
    [2.2, 5.2, 4.3, 4.7],
    font_size=8.4,
)

doc.add_heading("2.7  验收标准", level=2)
for index, item in enumerate(
    [
        "8 个实验页面均可通过首页或导航访问，且构建产物中不存在 404 路由。",
        "每个实验包含四段内容、可编辑数据表、即时计算结果和误差分析。",
        "修改数据后，至少一个计算指标与一个图形/误差文本发生变化。",
        "刷新页面后可从 localStorage 恢复草稿；清除浏览器数据后回到默认示例。",
        "手机 390 px 下页面不出现横向溢出；宽表格在内部滚动。",
        "`pnpm typecheck`、`pnpm build` 通过；GitHub Actions 部署成功。",
        "线上首页、实验页和静态资源返回 200，且 basePath 为 `/physics-lab`。",
    ],
    start=1,
):
    bullet(f"AC-{index}：{item}")

# ---------- 3 ----------
doc.add_heading("3  总体设计", level=1)
doc.add_heading("3.1  设计原则", level=2)
bullet("内容优先：先保证实验讲解、公式和数据表正确，再追求视觉与交互。")
bullet("静态优先：最终版本不使用后端、数据库、账号或运行时 AI 服务，部署和维护成本最低。")
bullet("计算与视图分离：每个实验的计算逻辑放在 lib/*.ts，页面组件只负责输入、展示和交互。")
bullet("统一模式：8 个实验共享相同的数据流、页面结构、侧栏、页眉页脚和本地保存机制。")
bullet("可验证：所有计算使用纯函数，输出可预测；关键路径有类型检查和浏览器验证。")
bullet("可扩展：新增实验时复制现有结构，不修改其他实验的内部实现。")

doc.add_heading("3.2  系统架构", level=2)
para(
    "系统是纯静态 Web 应用。用户浏览器从 GitHub Pages 加载 HTML、CSS、JavaScript 和图片；React 客户端组件在浏览器内运行，调用 TypeScript 计算模块，将结果渲染为表格、指标、SVG 图表和误差文本。实验数据只写入当前浏览器的 localStorage。开发阶段由 Git 仓库保存源码，GitHub Actions 在每次推送到 main 时执行安装、类型检查、静态构建并部署 out/ 目录。"
)
add_image(DOCS / "design-architecture.png", 16.0, "图 3-1  静态版系统架构与数据流")
para(
    "需要强调的是：线上运行时没有后端服务、没有数据库、没有 AI API 调用，也没有用户数据上传。AI 工具仅在开发阶段使用。"
)

doc.add_heading("3.3  技术选型", level=2)
add_table(
    ["层次", "技术", "选型理由"],
    [
        ["框架", "Next.js 15.5.7（App Router）", "支持 React 19、文件路由和静态导出；生态成熟"],
        ["语言", "TypeScript 5.8（strict）", "为实验数据结构和计算结果提供类型约束"],
        ["UI", "React 19.1.1", "组件化实现表格、图表和交互状态"],
        ["公式", "KaTeX", "公式渲染清晰，适合数学表达式"],
        ["图标", "lucide-react", "轻量、风格统一的 SVG 图标"],
        ["图表", "自绘 SVG", "不引入图表库，便于与页面风格和实验语义贴合"],
        ["静态导出", "next build（output: export）", "生成 out/，可部署到任意静态托管"],
        ["部署", "GitHub Pages + GitHub Actions", "免费、无需服务器、支持 HTTPS 和自动发布"],
        ["辅助工具", "pypdfium2、OCR、Playwright、Git", "教材扫描页读取、浏览器验收和版本管理"],
    ],
    [2.3, 6.0, 8.1],
    font_size=8.6,
)

doc.add_heading("3.4  页面与路由", level=2)
add_table(
    ["路由", "页面", "主要内容"],
    [
        ["/", "首页", "主视觉、实验入口、能力说明、静态站点说明"],
        ["/experiments/hall-effect/", "霍尔效应测磁场", "实验 2-22；换向电压与 V_H–B 拟合"],
        ["/experiments/youngs-modulus/", "拉伸法测弹性模量", "实验 2-2；光杠杆、逐差法和不确定度"],
        ["/experiments/newtons-rings/", "牛顿环实验", "实验 2-31；暗环直径与曲率半径"],
        ["/experiments/spectrometer/", "分光计测玻璃折射率", "实验 2-28；顶角与最小偏向角"],
        ["/experiments/rotating-liquid/", "旋转液体测重力加速度", "实验 3-14；高度差法与斜率法"],
        ["/experiments/oscilloscope/", "示波器的基础测量", "实验 2-20；电压、时基和李萨如"],
        ["/experiments/grating/", "光栅常数的测定", "实验 2-29；衍射角和光栅常数"],
        ["/experiments/photoelectric/", "光电效应测普朗克常量", "实验 3-8；U₀–ν 拟合求 h 与 W"],
    ],
    [4.6, 5.2, 6.6],
    font_size=8.4,
)

doc.add_heading("3.5  目录结构", level=2)
code_block(
    "app/\n"
    "  layout.tsx                 全局布局、页眉页脚、元数据\n"
    "  page.tsx                   首页与实验入口\n"
    "  globals.css                设计系统与响应式样式\n"
    "  experiments/<slug>/page.tsx 8 个实验页面\n"
    "components/\n"
    "  site-header.tsx            主导航与静态站点提示\n"
    "  *-workbench.tsx            每个实验的交互工作台\n"
    "  *-diagram.tsx              每个实验的原理示意图\n"
    "  formula.tsx                KaTeX 公式组件\n"
    "lib/\n"
    "  <experiment>.ts            计算、类型、示例数据与校验\n"
    "scripts/\n"
    "  serve-static.mjs           本地静态预览服务器\n"
    "public/.nojekyll             GitHub Pages 兼容文件\n"
    ".github/workflows/deploy.yml GitHub Actions 构建与部署\n"
    "docs/                        预览图、架构图与设计文档"
)

doc.add_heading("3.6  数据流", level=2)
add_table(
    ["步骤", "输入", "处理", "输出"],
    [
        ["1", "默认示例或 localStorage 草稿", "createDefault* / normalize*", "初始 payload"],
        ["2", "用户在表格中编辑", "setState 更新行数据", "新的 rows / params"],
        ["3", "rows / params", "useMemo 调用 calc* 纯函数", "计算结果对象"],
        ["4", "结果对象", "React 渲染","表格计算列、指标、SVG 图表、误差文本"],
        ["5", "dirty 状态", "useEffect 写入 localStorage", "本地草稿"],
        ["6", "页面刷新", "读取 localStorage 并 normalize", "恢复上次状态"],
    ],
    [1.2, 4.4, 5.7, 5.1],
    font_size=8.5,
    align_center_cols={0},
)

doc.add_heading("3.7  状态与本地存储", level=2)
para(
    "每个工作台使用 React 自身状态保存输入，不引入额外状态管理库。输入发生变化时将 dirty 置为 true，随后由 useEffect 写入当前实验的 localStorage 键。草稿的键名统一为 `gewu:<experiment>:draft:v1:guest`，值为 `{savedAt, payload}`。页面首次挂载时读取并规范化草稿；没有草稿时使用默认示例。"
)
add_table(
    ["项目", "设计"],
    [
        ["存储位置", "浏览器 localStorage（按 origin 隔离）"],
        ["键名模式", "gewu:<experiment>:draft:v1:guest"],
        ["值结构", "{ savedAt: number, payload: { version: 1, ... } }"],
        ["写入时机", "用户在表格/参数中修改后"],
        ["恢复时机", "页面加载时，若存在合法草稿则恢复"],
        ["清理方式", "点击“清空读数”仅清空当前数据；浏览器清除站点数据会删除草稿"],
        ["同步范围", "仅当前设备、当前浏览器；不跨设备"],
    ],
    [3.2, 13.2],
    font_size=8.8,
    first_col_bold=True,
)

doc.add_heading("3.8  视觉与响应式设计", level=2)
bullet("色彩：深青绿表示主操作与科学工具，琥珀色表示强调和图表数据，米白色作为卡片背景。")
bullet("布局：桌面采用左侧目录 + 右侧内容；手机隐藏主导航，内容单列，侧栏说明保留。")
bullet("表格：设置最小宽度，外层容器横向滚动，避免宽表格撑破页面。")
bullet("公式：使用 KaTeX；长公式在公式块内横向滚动，避免移动端溢出。")
bullet("可访问性：输入框带 aria-label，图表带说明文字或 aria-label，标题层级清晰。")
bullet("页眉：显示“纯静态 · 数据存本机”，明确无账号和数据边界。")

# ---------- 4 ----------
doc.add_heading("4  功能阐述", level=1)
doc.add_heading("4.1  首页", level=2)
para(
    "首页承担“入口”和“说明”两个职能。上半部分用大标题、简介和主操作按钮引导用户开始实验；中间展示 8 个实验卡片，每张卡片包含实验编号、学科方向、标题、简要说明和数据规模；下半部分说明工作台能力，并再次说明静态数据保存方式。"
)
bullet("主操作：开始霍尔效应实验、查看能力说明。")
bullet("实验卡片：8 个实验均可从首页直达，卡片按两列网格排列。")
bullet("能力说明：公式与常量、数据表、误差分析三张说明卡。")
bullet("静态提示：明确“无需登录、数据留在本机、不跨设备同步”。")

doc.add_heading("4.2  实验页四段式结构", level=2)
add_table(
    ["区块", "内容", "页面元素"],
    [
        ["01 实验介绍", "背景、原理、目的、仪器、原理图和推导", "正文、公式块、示意图、提示框"],
        ["02 实验步骤", "按操作顺序列出步骤与注意事项", "编号步骤、提示框、数据表说明"],
        ["03 公式与计算", "参数输入、数据表、计算列、示例/清空", "可编辑表格、计算列、结果摘要"],
        ["04 误差分析", "拟合图、误差表、误差来源、思考题", "SVG 图、指标卡、表格、折叠问答"],
    ],
    [3.2, 7.6, 5.6],
    font_size=8.3,
    first_col_bold=True,
)

doc.add_heading("4.3  通用交互工作台", level=2)
para(
    "所有工作台遵循统一交互模式：顶部为实验参数和“填入示例 / 清空读数”；中部为若干数据表；底部为当前数据完整性提示、结果摘要和本地保存说明。输入单元格采用文本输入，计算结果单元格以浅色背景区分，不可编辑。"
)
bullet("输入容错：支持小数点和逗号作为小数分隔符；空值显示“—”，不生成 NaN。")
bullet("结果联动：改为有效数据后，结果卡、图表、误差摘要同步刷新。")
bullet("缺项提示：数据不完整时明确提示还缺哪些行或参数，避免误用部分数据。")
bullet("示例与清空：示例用于快速理解；清空用于开始自己的测量。")

doc.add_heading("4.4  八个实验的功能", level=2)
add_table(
    ["实验", "输入数据", "计算 / 图表", "误差与结果"],
    [
        ["霍尔效应", "工作电流 I_S、9 组励磁电流 I_M 与四向电压 V_H1–V_H4", "V_H 平均、线圈磁场 B、K_H、V_H–B 拟合、载流子浓度 n", "拟合 R²、斜率/截距标准误、n 的扩展不确定度"],
        ["拉伸法测弹性模量", "5 次钢丝直径、8 组加/减砝码读数、L/b/a 参数", "直径均值、逐差法 Δn、光杠杆 E、荷载–读数拟合", "E 的 A/B 类不确定度、相对不确定度、拟合图"],
        ["牛顿环", "5 对环级 m/n、左右位置读数、钠光波长", "暗环直径 D、D² 差、曲率半径 R", "R 的平均值、标准差、扩展不确定度、柱状图"],
        ["分光计", "5 组顶角双游标读数、5 组最小偏向角读数", "顶角 A、最小偏向角 δ_min、玻璃折射率 n", "n 的均值、标准差、扩展不确定度、逐次对比图"],
        ["旋转液体", "直径、屏高、液面高、6 组高度差、8 组光点距离", "高度差法 g、tanθ–n² 拟合、斜率法 g", "两种方法的 g、拟合 R²、扩展不确定度、与参考值偏差"],
        ["示波器", "6 组电压、8 组时基、7 组李萨如数据", "U_pp、U_e、T、f、李萨如 f_y", "三类平均/最大相对误差、对比散点图"],
        ["光栅", "已知波长、零级双游标、左右各 5 组读数", "左右衍射角、d = λ/sinφ、刻线密度", "d 的均值、标准差、扩展不确定度、柱状图"],
        ["光电效应", "4 条汞灯谱线波长与截止电压 U₀", "频率 ν、光子能量、U₀–ν 线性拟合、h、逸出功 W", "h 的拟合不确定度、百分误差、截止频率/波长"],
    ],
    [2.6, 4.6, 5.2, 4.0],
    font_size=7.9,
)

doc.add_heading("4.5  图表与误差分析", level=2)
para(
    "图表全部使用手写 SVG，和页面视觉保持一致。它们不是装饰图，而是计算结果的呈现：霍尔效应展示 V_H–B 拟合线；杨氏模量展示荷载–读数拟合；牛顿环展示逐次 R 的分布；分光计展示逐次 n 的对比；旋转液体展示 tanθ–n² 拟合；示波器展示电压设定值与测量值对比；光栅展示逐次 d；光电效应展示 U₀–ν 拟合和纵轴截距。"
)
para(
    "误差分析以 A 类统计分量为主：对多次测量求平均值、样本标准差和平均值的标准不确定度，再按 k = 2 给出扩展不确定度；部分实验将仪器误差按 B 类分量计入。页面对每类误差给出文字解释、可能来源和改进建议，并在末尾提供思考题。"
)

doc.add_heading("4.6  本地草稿", level=2)
para(
    "每个实验独立保存草稿，刷新页面后恢复。草稿只在当前浏览器中有效；清除站点数据、换浏览器或换设备后不会同步。页面侧栏的“本地保存”卡片和页眉的“纯静态 · 数据存本机”同时提示这一边界。"
)

doc.add_heading("4.7  导航与来源信息", level=2)
para(
    "页眉包含首页、实验库和 8 个实验的快速链接，右侧显示静态站点提示；页脚提供完整实验链接。每个实验页面底部有“内容依据”卡片，标注教材实验编号、页码和页面实现范围。"
)

doc.add_heading("4.8  实验页示例", level=2)
add_image(DOCS / "preview-photoelectric.png", 15.2, "图 4-1  光电效应实验页（静态版，含侧栏本地保存说明）")

doc.add_heading("4.9  新增实验的扩展方式", level=2)
reset_numbering()
numbered("在 lib/ 下增加计算模块，定义输入类型、默认示例、计算函数和草稿规范化函数。")
numbered("在 components/ 下增加工作台组件和原理示意图。")
numbered("在 app/experiments/<slug>/ 下增加页面，按四段式组合讲解、步骤、工作台和误差分析。")
numbered("在首页增加实验卡片，在页眉和页脚增加链接。")
numbered("运行 `pnpm typecheck`、`pnpm build`，在浏览器中验证计算、草稿和手机布局。")

# ---------- 5 ----------
doc.add_heading("5  实验计算模型", level=1)
doc.add_heading("5.1  计算层约定", level=2)
bullet("所有计算函数为纯函数：输入 payload，输出结果对象；不访问 DOM、网络或全局状态。")
bullet("数值输入先规范化：空字符串转为 null，逗号转为小数点，非法数值不参与计算。")
bullet("每个实验都有默认示例、空白模板和草稿规范化函数；示例数据只用于演示。")
bullet("计算输出包含完整标志 complete，页面据此决定是否展示最终结论。")
bullet("单位在函数内部统一换算（mm→m、mV→V、nm→m 等），避免页面层重复换算。")

doc.add_heading("5.2  各实验核心关系", level=2)
add_table(
    ["实验", "核心公式 / 关系", "误差处理"],
    [
        ["霍尔效应", "V_H = (|V_H1|+|V_H2|+|V_H3|+|V_H4|)/4；B = k_I·I_M；K_H = V_H/(I_S·B)；n = 1/(K_H e d)", "V_H–B 最小二乘拟合，由斜率求 K_H，再传播到 n；给出扩展不确定度"],
        ["拉伸法测弹性模量", "E = 8 L b F /(π d² a Δn)；逐差法 Δn = [(n_5−n_1)+…+(n_8−n_4)]/4", "直径 A/B 类、Δn A/B 类，比较法/相对不确定度"],
        ["牛顿环", "R = (D_m² − D_n²)/[4(m−n)λ]", "5 组 R 的均值、标准差、扩展不确定度；D² 差"],
        ["分光计", "A = (A_left + A_right)/2；n = sin[(A+δ_min)/2]/sin(A/2)", "顶角与偏向角分别求均值和不确定度，再传播到 n"],
        ["旋转液体", "tan2θ = d/(H−h)；tanθ ∝ n²；高度差法和斜率法分别求 g，最终采用 tanθ–n² 拟合", "g 的拟合不确定度与相对误差；两种方法并列展示"],
        ["示波器", "U_pp = DIV × V/DIV；U_e = U_pp/(2√2)；T = DIV × TIME/DIV；f = 1/T；f_y = f_x n_x/n_y", "与设定值/标准值比较，计算平均与最大相对误差"],
        ["光栅", "φ_L、φ_R 由双游标零点读数求角差；φ₁ = (φ_L+φ_R)/2；d = λ/sinφ₁", "逐次 d 的均值、标准差、扩展不确定度，换算刻线密度"],
        ["光电效应", "eU₀ = ½mv_max²；U₀ = (h/e)ν − W/e；h = e·斜率；W = −e·截距", "U₀–ν 线性拟合的斜率标准误、h 的扩展不确定度、百分误差"],
    ],
    [2.3, 9.4, 4.8],
    font_size=7.8,
)

doc.add_heading("5.3  拟合与不确定度", level=2)
para(
    "系统使用最小二乘拟合直线，计算斜率、截距、决定系数 R²、残差和斜率标准误。霍尔效应、杨氏模量、旋转液体和光电效应的拟合结果会直接进入误差分析；牛顿环、分光计、光栅和示波器则以多次测量的平均值与标准不确定度为主。所有结果在数据不完整时只显示缺项提示，不输出误导性的最终结论。"
)
add_table(
    ["指标", "定义", "用途"],
    [
        ["样本标准差 s", "s = sqrt(Σ(x_i − x̄)²/(n−1))", "衡量多次测量的分散程度"],
        ["均值标准不确定度 u_A", "u_A = s/√n", "A 类不确定度"],
        ["扩展不确定度 U", "U = k·u，取 k = 2", "结果表达与相对不确定度"],
        ["R²", "1 − SSE/SST", "判断线性拟合质量"],
        ["斜率标准误", "sqrt(SSE/(n−2)/Sxx)", "传播到 h、K_H、g 等结果"],
        ["相对误差", "|测量值−参考值|/参考值 ×100%", "光电效应百分误差、示波器误差等"],
    ],
    [3.1, 7.0, 6.4],
    font_size=8.2,
    first_col_bold=True,
)

# ---------- 6 ----------
doc.add_heading("6  数据结构与存储设计", level=1)
doc.add_heading("6.1  localStorage 键与值", level=2)
code_block(
    "键：gewu:<experiment>:draft:v1:guest\n"
    "值：{\n"
    "      \"savedAt\": 1766000000000,\n"
    "      \"payload\": { \"version\": 1, ... }\n"
    "    }\n"
    "\n"
    "示例：gewu:photoelectric:draft:v1:guest"
)
para(
    "键名中的 `<experiment>` 为实验 slug，例如 hall-effect、youngs-modulus、photoelectric。每个实验独立保存，互不覆盖。"
)

doc.add_heading("6.2  各实验主要字段", level=2)
add_table(
    ["实验", "payload 主要字段", "默认数据"],
    [
        ["霍尔效应", "isMa、rows[9]（im、vh1–vh4）", "工作电流 3.00 mA；9 组励磁电流与换向电压"],
        ["杨氏模量", "lengthMm、mirrorScaleMm、leverArmMm、diameters[5]、rows[8]（load、nAdd、nRemove）", "5 个直径、8 组加/减砝码读数"],
        ["牛顿环", "wavelengthNm、rows[5]（m、n、左右位置）", "5 对环级、5 组位置读数"],
        ["分光计", "apexRows[5]、deviationRows[5]（双游标读数）", "5 组顶角、5 组最小偏向角"],
        ["旋转液体", "diameterMm、screenHeightMm、liquidHeightMm、heightRows[6]、slopeRows[8]", "6 组高度差、8 组光点距离"],
        ["示波器", "knownFrequencyHz、voltageRows[6]、timeRows[8]、lissajousRows[7]", "电压/时基/李萨如示例"],
        ["光栅", "wavelengthNm、zeroAlpha、zeroBeta、leftRows[5]、rightRows[5]", "钠黄光 589.3 nm，左右各 5 组"],
        ["光电效应", "rows[4]（wavelengthNm、stoppingVoltage）", "4 条汞灯谱线与截止电压"],
    ],
    [2.4, 9.0, 5.0],
    font_size=7.8,
)

doc.add_heading("6.3  数据保存与恢复流程", level=2)
reset_numbering()
numbered("首次访问：页面根据 createDefault* 生成示例 payload。")
numbered("用户编辑：工作台更新 rows 或参数，并将 dirty 置为 true。")
numbered("草稿写入：effect 监听 dirty，把当前 payload 和 savedAt 写入 localStorage。")
numbered("再次访问：读取键值，调用 normalize* 校验结构；合法则恢复，非法则使用示例。")
numbered("清空：清空按钮只重置当前实验数据，不删除其他实验的键。")

doc.add_heading("6.4  从多用户到静态的演进", level=2)
para(
    "早期版本采用 SQLite 数据库，包含 users、sessions、saved_work 三张表；用户登录后，每个用户对每个实验保留一份 JSON 数据。该方案适合一台常驻服务器，但与“零服务器、零域名、零内网穿透”的公开访问目标冲突。静态化时移除了 API、认证、数据库和会话代码，改为浏览器本地草稿。当前仓库不再包含数据库文件和后端依赖，部署产物为 out/ 目录。"
)
add_table(
    ["早期设计", "当前设计", "影响"],
    [
        ["SQLite：users / sessions / saved_work", "localStorage：按实验保存草稿", "数据只在当前浏览器可用"],
        ["邮箱注册 / 登录", "无账号，打开即用", "无需维护密码、会话和限流"],
        ["服务端 API 保存与读取", "客户端 useEffect 写入 / 恢复", "部署为纯静态，可放 GitHub Pages"],
        ["多用户数据隔离", "浏览器 origin 隔离", "无法跨设备同步，隐私风险更低"],
    ],
    [7.0, 5.6, 4.0],
    font_size=8.0,
)

# ---------- 7 ----------
doc.add_heading("7  系统实现", level=1)
doc.add_heading("7.1  计算模块", level=2)
para(
    "8 个 lib/*.ts 模块分别负责一个实验。每个模块通常包含：常量、输入/结果类型、默认示例、空白模板、数值规范化、计算函数、拟合函数、草稿规范化函数。计算函数以 payload 为输入，返回完整结果对象；页面组件只读取结果，不再重复公式。"
)
add_table(
    ["模块", "主要职责"],
    [
        ["lib/hall.ts", "换向电压平均、线圈磁场、霍尔系数、载流子浓度、V_H–B 拟合"],
        ["lib/youngs.ts", "直径均值、逐差法、光杠杆弹性模量、A/B 类不确定度、拟合"],
        ["lib/newton.ts", "暗环直径平方差、曲率半径、均值与标准差、扩展不确定度"],
        ["lib/spectrometer.ts", "角度解析（十进制度/度分）、双游标角差、顶角、最小偏向角、折射率"],
        ["lib/rotating.ts", "高度差法 g、tanθ–n² 拟合、斜率法 g、不确定度"],
        ["lib/oscilloscope.ts", "电压峰峰值/有效值、周期/频率、李萨如频率与相对误差"],
        ["lib/grating.ts", "左右衍射角、光栅常数、刻线密度、不确定度"],
        ["lib/photoelectric.ts", "频率/能量换算、U₀–ν 拟合、h、逸出功、百分误差"],
    ],
    [4.2, 12.2],
    font_size=8.7,
    first_col_bold=True,
)

doc.add_heading("7.2  工作台组件", level=2)
para(
    "每个实验对应一个 `*-workbench.tsx` 客户端组件。组件负责：读取/恢复本地草稿、维护输入状态、调用计算函数、渲染数据表和计算列、展示结果摘要与误差分析、提供示例/清空按钮。工作台内部的大量表格和卡片共享全局样式，避免每个实验重复实现视觉细节。"
)
bullet("输入列：可编辑，使用 aria-label 标记行号和字段。")
bullet("计算列：带浅色背景，只读，避免用户误解为可输入项。")
bullet("图表：以结果对象为数据源，随输入重算；图表带有说明文字。")
bullet("提示：缺项、计算资格和本地保存说明均以文字呈现。")

doc.add_heading("7.3  设计系统与样式", level=2)
para(
    "全局样式位于 app/globals.css，包含首页、实验页、表格、公式、指标卡、页眉页脚、响应式断点等。实验页采用左侧目录和右侧内容的两栏布局；在窄屏下隐藏主导航，内容降为单列。表格和公式块设置最小宽度/滚动容器，避免长内容撑破页面。"
)

doc.add_heading("7.4  公式与图形", level=2)
para(
    "公式使用 KaTeX 渲染；行内公式和独立公式分别使用不同容器。SVG 图由组件直接绘制，包含坐标轴、刻度、数据点、拟合线或均值线，并通过 aria-label 提供图形说明。自绘 SVG 的好处是无需额外图表依赖，且能精确匹配页面配色和实验语境。"
)

doc.add_heading("7.5  静态导出与本地预览", level=2)
para(
    "next.config.ts 设置 `output: \"export\"`、`trailingSlash: true` 和 `images.unoptimized`。构建后生成 out/ 目录，包含首页、8 个实验页、404 页面和静态资源。`pnpm start` 运行 scripts/serve-static.mjs，用 Node 内置 HTTP 模块提供本地静态文件服务，便于在没有服务器组件的情况下预览。"
)

doc.add_heading("7.6  代码质量约束", level=2)
bullet("TypeScript strict 模式；类型检查命令为 `pnpm typecheck`。")
bullet("每个实验的输入和结果均有明确类型；空值以 null 表示。")
bullet("修改输入后由 useMemo 重算，避免在渲染函数中产生副作用。")
bullet("本地存储读写均有 try/catch，兼容禁用 localStorage 的浏览器。")
bullet("组件不使用 `dangerouslySetInnerHTML`，用户输入按文本渲染。")
bullet("构建前删除旧的 `.next` 类型缓存可避免已删除路由的残留类型报错。")

# ---------- 8 ----------
doc.add_heading("8  测试与验证", level=1)
doc.add_heading("8.1  测试策略", level=2)
para(
    "测试分为四层：静态类型检查、构建验证、浏览器交互测试、线上部署验证。由于项目没有后端和数据库，测试重点放在页面可达性、计算结果联动、本地草稿恢复、移动端布局和部署路径。"
)
add_table(
    ["层级", "手段", "关注点"],
    [
        ["类型检查", "`pnpm typecheck`", "组件 props、结果类型、空值分支"],
        ["静态构建", "`pnpm build`", "14 个页面成功导出；无 API/动态路由残留；out/ 生成"],
        ["浏览器测试", "Playwright + Edge", "页面加载、输入联动、草稿恢复、手机宽度"],
        ["线上验证", "HTTP 请求", "首页、实验页、资源路径返回 200"],
        ["人工检查", "代码与页面走查", "公式、文案、视觉、表格可读性"],
    ],
    [2.5, 4.8, 9.1],
    font_size=8.6,
)

doc.add_heading("8.2  测试用例与结果", level=2)
add_table(
    ["编号", "测试内容", "结果"],
    [
        ["TC-01", "首页显示 8 个实验卡片，无登录/注册链接", "通过"],
        ["TC-02", "8 个实验路由均返回 200，页面标题正确", "通过"],
        ["TC-03", "修改光电效应 U₀ 后，h 与拟合结果更新", "通过"],
        ["TC-04", "刷新页面后，修改后的 U₀ 从本地草稿恢复", "通过"],
        ["TC-05", "手机 390 px 下首页/实验页无页面级横向溢出", "通过"],
        ["TC-06", "`pnpm typecheck` 无错误", "通过"],
        ["TC-07", "`pnpm build` 导出 14 个静态页面", "通过"],
        ["TC-08", "GitHub Actions 构建并部署成功", "通过"],
        ["TC-09", "线上首页、光电效应页返回 200；CSS/JS 使用 `/physics-lab/_next`", "通过"],
    ],
    [1.4, 10.4, 4.6],
    font_size=8.3,
    align_center_cols={0, 2},
)

doc.add_heading("8.3  测试中发现并修复的问题", level=2)
add_table(
    ["问题", "原因", "处理"],
    [
        ["扫描版 PDF 无法直接提取文本", "页面是图片而非文字层", "先用 pypdfium2 渲染页面，再通过 OCR 识别"],
        ["手机端长公式造成页面横向溢出", "公式块/网格子项的最小内容宽度撑开布局", "为网格子项设置 min-width: 0，公式块限制最大宽度并支持横向滚动"],
        ["GitHub Pages 子路径资源 404", "站点不在域名根路径", "构建时注入 `NEXT_PUBLIC_BASE_PATH=/physics-lab`，并使用 trailingSlash"],
        ["GitHub Pages 未启用导致部署失败", "仓库 Pages 尚未配置", "启用 Pages，工作流增加 configure-pages enablement"],
        ["Vercel 等 Serverless 平台无法持久保存 SQLite", "运行实例文件系统为临时存储", "改为纯静态站点，数据存浏览器"],
        ["已删除路由的旧类型文件导致 typecheck 失败", ".next/types 残留", "删除 .next 后重新运行类型检查"],
    ],
    [5.0, 5.8, 5.6],
    font_size=7.9,
)

doc.add_heading("8.4  测试边界", level=2)
para(
    "当前自动化测试覆盖页面加载、典型输入修改、草稿恢复和部署路径，但尚未建立完整的单元测试套件，也没有在 CI 中运行浏览器测试。公式正确性主要依据教材和示例数据人工核对；正式使用前仍应由任课教师复核公式、单位和有效数字要求。"
)

# ---------- 9 ----------
doc.add_heading("9  AI 工具使用说明", level=1)
doc.add_heading("9.1  使用原则", level=2)
para(
    "AI 工具在本项目中定位为开发与整理助手，而不是实验数据来源或最终裁决者。项目遵循三条原则：第一，AI 输出必须能追溯到教材、源码或测试结果；第二，AI 生成的代码必须通过类型检查、构建和浏览器验证；第三，实验公式、数据解释和最终发布由项目负责人决策。"
)
callout(
    "运行时声明",
    "线上站点不调用任何 AI 服务，不向第三方发送用户输入，也不使用生成式 AI 实时生成答案。AI 只参与开发阶段的教材解析、代码编写、测试和文档整理。",
    fill=TEAL_LIGHT,
    title_color=TEAL,
)

doc.add_heading("9.2  使用的工具", level=2)
add_table(
    ["工具", "用途", "使用阶段", "主要产物"],
    [
        ["DeepSeek 编程助手", "需求拆解、代码生成与重构、调试、测试脚本、文档草稿", "全流程", "页面、组件、计算模块、测试脚本、文档"],
        ["PDF 渲染工具（pypdfium2）", "将扫描版教材页面渲染为图片", "教材解析", "页面图片"],
        ["OCR / 视觉识别工具", "识别教材页中的标题、目的、原理、公式、步骤和思考题", "教材解析", "实验内容初稿"],
        ["Playwright + Edge", "桌面/移动端浏览器自动化测试", "测试", "页面截图与验证结果"],
        ["Git / GitHub Actions", "版本管理、构建与部署", "集成与发布", "main 分支、Pages 部署"],
    ],
    [3.5, 6.0, 2.8, 4.1],
    font_size=8.0,
)

doc.add_heading("9.3  分阶段使用说明", level=2)
add_table(
    ["阶段", "AI 承担的工作", "人工/规则检查"],
    [
        ["需求分析", "把“主页面 + 四段式子页面 + 计算表格 + 误差分析”拆成页面结构和数据流", "确认实验范围、最终静态部署方式"],
        ["教材解析", "渲染扫描页、OCR 识别、提取公式与思考题", "对照教材页码、公式编号和单位"],
        ["实验建模", "设计输入字段、示例数据、结果指标和误差分析结构", "确认公式与教材一致、变量命名清楚"],
        ["编码实现", "生成 lib/*.ts、*-workbench.tsx、*-diagram.tsx、页面和样式", "TypeScript 类型检查、构建、页面验收"],
        ["测试", "生成浏览器操作脚本、检查移动端溢出和本地草稿", "运行测试、查看截图、确认实际结果"],
        ["静态化", "移除后端/数据库/认证，改为静态导出与 localStorage", "确认无 API 残留、无敏感信息、构建通过"],
        ["部署", "生成 GitHub Actions 工作流、处理 basePath 与 `.nojekyll`", "启用 Pages、检查 Actions 日志、验证线上 URL"],
        ["文档", "整理需求、架构、功能、测试和 AI 使用说明", "核对数据、链接、版本和表述"],
    ],
    [2.4, 8.4, 5.6],
    font_size=7.9,
)

doc.add_heading("9.4  关键提示词示例", level=2)
add_table(
    ["阶段", "提示词 / 用户目标（摘要）", "AI 产出"],
    [
        ["初始需求", "“主页选择实验，子页面依次是介绍、步骤、公式计算表、误差分析；可逐个补全，数据考虑用 MySQL。”", "总体页面结构、数据模型、实验工作台模式"],
        ["首个实验", "“127–130 页，先根据 PDF 生成一个实验，联网多人用。”", "霍尔效应页面、计算模块与多用户方案"],
        ["逐个补全", "“分光计吧”“再来个旋转液体吧”“示波器”“163 光栅常数”“光电效应”。", "新增实验的计算、表格、图表和误差分析"],
        ["部署转向", "“做成静态的吧。”", "移除后端/数据库/登录，静态导出与本地草稿"],
        ["GitHub 托管", "“能不能上传到 GitHub 上托管？”", "GitHub Pages 工作流、basePath 处理和部署步骤"],
        ["文档", "“生成软件设计与开发文档，包含需求说明、功能阐述、AI 工具使用说明等。”", "本设计与开发文档"],
    ],
    [2.3, 8.9, 5.2],
    font_size=7.7,
)

doc.add_heading("9.5  AI 输出验收流程", level=2)
reset_numbering()
for item in [
    "类型检查：`pnpm typecheck` 通过，接口 props 与结果字段无类型错误。",
    "构建验证：`pnpm build` 成功导出 8 个实验页面和 404 页面。",
    "浏览器验证：打开每个实验页，修改输入，确认结果联动。",
    "草稿验证：编辑后刷新，确认 localStorage 恢复；清空后回到示例。",
    "移动端验证：在 390 px 宽度下检查无页面级横向溢出。",
    "部署验证：GitHub Actions 成功，线上页面与资源返回 200。",
    "内容复核：公式、单位、页码与教材一致；示例数据不被当作真实数据。",
]:
    numbered(item)

doc.add_heading("9.6  AI 风险与控制", level=2)
add_table(
    ["风险", "表现", "控制措施"],
    [
        ["公式幻觉", "公式、下标或单位与教材不一致", "对照教材页码逐条检查；用示例数据手工验算；保留公式编号"],
        ["OCR 误识别", "扫描页中的符号、上下标识别错误", "渲染后逐页查看；关键公式回到原文核对"],
        ["代码与需求偏差", "页面结构缺失或交互不符合要求", "按四段式清单验收；浏览器测试逐页检查"],
        ["示例数据误导", "示例结果看起来像真实测量", "页面和文档明确说明示例仅用于演示"],
        ["上下文与版本漂移", "旧路由、旧类型缓存或部署配置残留", "清理 .next；检查构建产物；以 Git 提交为准"],
        ["隐私与合规", "误将用户数据或密钥写入仓库", "静态站点不采集数据；检查 .gitignore 与提交内容"],
    ],
    [3.0, 6.2, 7.2],
    font_size=8.0,
)

doc.add_heading("9.7  人工决策与责任边界", level=2)
para(
    "以下决策由项目负责人或使用者确认：选择哪些实验、最终采用静态还是多用户方案、是否公开发布、教材内容与公式是否符合课程要求、示例数据是否适合展示、线上地址与仓库是否公开。AI 助手不替代真实的实验测量、教师批改和学术判断。"
)

doc.add_heading("9.8  学术与版权说明", level=2)
para(
    "实验内容依据课程教材的扫描页整理，页面以“内容依据”标注实验编号和页码；原理示意图为重新绘制的教学示意，不直接复制教材版式。AI 在整理时可能产生表述偏差，正式使用前应以教材、任课教师要求为准。"
)

# ---------- 10 ----------
doc.add_heading("10  部署与运维", level=1)
doc.add_heading("10.1  本地开发", level=2)
code_block(
    "pnpm install\n"
    "pnpm dev\n"
    "# 打开 http://localhost:3000"
)
doc.add_heading("10.2  构建与本地预览", level=2)
code_block(
    "pnpm typecheck\n"
    "pnpm build          # 生成 out/\n"
    "pnpm start          # 使用 scripts/serve-static.mjs 预览 out/"
)
para(
    "`pnpm start` 只提供静态文件服务，不再运行 Next.js 服务器。这样本地预览与线上静态部署的行为一致。"
)

doc.add_heading("10.3  GitHub Pages", level=2)
para(
    "仓库包含 `.github/workflows/deploy.yml`，在推送到 main 或 master 时自动执行：安装 pnpm、安装依赖、执行 `pnpm build`、配置 Pages、上传 out/、部署。工作流会自动判断仓库名：如果仓库是 `用户名.github.io`，使用根路径；否则设置 `NEXT_PUBLIC_BASE_PATH=/仓库名`。"
)
add_table(
    ["项目", "值"],
    [
        ["仓库", "https://github.com/sky200746219/physics-lab"],
        ["在线地址", "https://sky200746219.github.io/physics-lab/"],
        ["Pages Source", "GitHub Actions"],
        ["HTTPS", "已启用"],
        ["构建产物", "out/（由 workflow 生成，不提交到仓库）"],
        ["兼容文件", "public/.nojekyll，避免下划线目录被 Jekyll 忽略"],
    ],
    [3.2, 13.2],
    font_size=8.8,
    first_col_bold=True,
)
para(
    "发布后发现 GitHub Pages 未启用会导致 configure-pages 步骤失败；启用 Pages 并重跑后，构建与部署均成功。后续若更换仓库名，工作流会自动重新计算 basePath，不需要手工修改链接。"
)

doc.add_heading("10.4  可选容器部署", level=2)
para(
    "仓库保留 Dockerfile 与 docker-compose.yml，使用多阶段构建：Node 阶段执行静态构建，Nginx 阶段只拷贝 out/。该方式仅用于本地或自有机器的静态预览，不是线上主路径。"
)
code_block("docker compose up -d --build\n# 浏览器访问 http://localhost:3000")

doc.add_heading("10.5  更新流程", level=2)
reset_numbering()
numbered("修改内容或代码，执行 `pnpm typecheck` 与 `pnpm build`。")
numbered("本地打开页面验证交互、草稿、手机布局。")
numbered("提交并推送到 main。")
numbered("等待 GitHub Actions 完成，检查线上地址和资源加载。")
numbered("若涉及教材内容，记录实验编号、页码和修订说明。")

# ---------- 11 ----------
doc.add_heading("11  安全、隐私与合规", level=1)
doc.add_heading("11.1  静态安全边界", level=2)
bullet("线上无后端接口，不存在登录、会话、密码和服务端数据库攻击面。")
bullet("无第三方统计脚本、无广告脚本、无运行时 AI 请求。")
bullet("用户输入通过 React 文本节点渲染，不使用 `dangerouslySetInnerHTML`。")
bullet("本站不采集姓名、邮箱、学号等个人信息；GitHub Pages 自身的访问日志由 GitHub 管理。")
bullet("仓库不包含数据库、密钥或环境变量文件；PDF 与本地数据文件在 .gitignore 中排除。")
bullet("静态资源通过 HTTPS 提供。")
doc.add_heading("11.2  数据隐私", level=2)
para(
    "实验数据保存在浏览器 localStorage。站点无法读取其他域的数据，也不会把草稿上传到服务器。清除浏览器数据会删除草稿；公开设备上使用时，建议使用后清除站点数据。"
)
doc.add_heading("11.3  内容合规", level=2)
para(
    "教材内容仅用于课程学习与实验辅助，页面标注来源页码；如需公开再分发，请确认教材版权与学校要求。示例数据为演示用途，不应作为真实实验记录提交。"
)

# ---------- 12 ----------
doc.add_heading("12  项目进度与版本", level=1)
add_table(
    ["阶段", "主要工作", "结果"],
    [
        ["需求与架构", "明确首页、四段式实验页、计算表格和误差分析", "确定 Next.js + 数据表工作台方案"],
        ["首批实验", "霍尔效应、杨氏模量等页面与计算模块", "验证四段式结构、数据表和拟合模式"],
        ["实验扩展", "逐个补充牛顿环、分光计、旋转液体、示波器、光栅、光电效应", "8 个实验全部上线"],
        ["静态化", "移除 API/登录/数据库，改为静态导出和 localStorage", "形成纯静态站点，可零服务器部署"],
        ["公开部署", "GitHub Actions、basePath、Pages 启用与验证", "GitHub Pages 上线成功"],
        ["文档", "整理需求、功能、设计、测试与 AI 使用说明", "本设计与开发文档"],
    ],
    [2.7, 9.5, 4.2],
    font_size=8.2,
)

# ---------- 13 ----------
doc.add_heading("13  存在问题与后续计划", level=1)
doc.add_heading("13.1  已知限制", level=2)
bullet("无账号和云端同步：数据只在当前浏览器，换设备不保留。")
bullet("无导出/导入：清除浏览器数据前无法从界面导出完整报告。")
bullet("无教师后台：不能布置实验、查看学生提交或统计成绩。")
bullet("误差分析以 A 类统计分量为主，部分页面加入 B 类仪器分量；完整报告仍需按课程要求合成。")
bullet("自动化测试尚未进入 CI：目前 CI 主要执行构建与部署，浏览器测试在本地执行。")
bullet("首页部分统计文案为早期手工统计口径，后续可改为按数据表自动汇总。")
bullet("GitHub Pages 在中国大陆部分网络下访问可能不稳定，本次未做 CDN 或镜像优化。")
bullet("暂无 PWA、离线安装和打印排版功能。")

doc.add_heading("13.2  后续计划", level=2)
add_table(
    ["优先级", "计划", "价值"],
    [
        ["高", "增加草稿导入/导出 JSON 与打印/PDF 报告", "解决本地数据丢失与实验报告输出问题"],
        ["高", "把浏览器测试加入 GitHub Actions", "每次改动自动验证 8 个实验与移动端"],
        ["中", "补充实验（如迈克尔逊干涉仪）", "扩展课程覆盖面"],
        ["中", "增加 B 类不确定度参数化与误差合成展示", "更完整地对应实验报告要求"],
        ["中", "自动统计首页数据组数", "统一页面统计口径"],
        ["低", "PWA 离线缓存与自定义域名", "提升移动端和访问稳定性"],
    ],
    [1.4, 8.6, 6.4],
    font_size=8.3,
    align_center_cols={0},
)

# ---------- 14 ----------
doc.add_heading("14  结论", level=1)
para(
    "本项目完成了从“多用户在线实验平台”到“纯静态学习与计算站点”的完整迭代：8 个实验均具备四段式内容、可编辑数据表、即时计算、拟合图表和误差分析，数据以浏览器本地草稿保存，并通过 GitHub Actions 部署到 GitHub Pages。静态化使站点摆脱了服务器、数据库、域名和内网穿透的依赖，降低了部署与隐私风险。"
)
para(
    "在开发方式上，AI 工具显著加快了教材解析、代码生成、测试和文档整理；通过类型检查、构建、浏览器验证和线上验证，项目保持了可运行的工程质量。后续工作应优先补强数据导出、自动化测试和误差分析的完整性，并持续邀请任课教师复核实验内容。"
)

# ---------- appendices ----------
doc.add_heading("附录 A  实验来源映射", level=1)
add_table(
    ["编号", "实验", "教材页", "PDF 页"],
    [
        ["2-22", "霍尔效应测磁场", "118–121", "127–130"],
        ["2-2", "拉伸法测金属丝的弹性模量", "029–032", "038–041"],
        ["2-31", "牛顿环实验", "163–166", "172–175"],
        ["2-28", "分光计测玻璃折射率", "149–152", "158–161"],
        ["3-14", "旋转液体测重力加速度", "249–253", "258–262"],
        ["2-20", "示波器的基础测量", "101–108", "110–117"],
        ["2-29", "光栅常数的测定", "154–158", "163–167"],
        ["3-8", "光电效应测普朗克常量", "220–224", "229–233"],
    ],
    [2.0, 8.7, 2.8, 2.9],
    font_size=8.6,
    align_center_cols={0, 2, 3},
)

doc.add_heading("附录 B  关键文件清单", level=1)
add_table(
    ["文件 / 目录", "说明"],
    [
        ["app/page.tsx", "首页与实验入口"],
        ["app/layout.tsx", "全局布局、页眉页脚、元数据"],
        ["app/experiments/*/page.tsx", "8 个实验页面"],
        ["app/components/local-storage-note.tsx", "侧栏本地保存说明"],
        ["components/*-workbench.tsx", "8 个交互工作台"],
        ["components/*-diagram.tsx", "8 个原理示意图"],
        ["lib/*.ts", "计算、类型、示例数据与草稿规范化"],
        ["app/globals.css", "设计系统、表格、公式、响应式样式"],
        ["scripts/serve-static.mjs", "本地静态预览服务"],
        ["scripts/build_design_assets.py", "本文档配图生成脚本"],
        ["scripts/build_design_doc.py", "本文档生成脚本"],
        ["public/.nojekyll", "GitHub Pages 兼容文件"],
        [".github/workflows/deploy.yml", "GitHub Actions 构建与部署工作流"],
        ["README.md", "项目说明、部署与数据保存说明"],
    ],
    [6.8, 9.6],
    font_size=8.4,
)

doc.add_heading("附录 C  AI 提示词记录（摘要）", level=1)
add_table(
    ["序号", "用户提示词 / 目标", "项目响应"],
    [
        ["1", "“我想要一个网页，功能是大学物理实验的计算以及学习……主页面可以选择实验……第一段介绍、第二段步骤、第三段公式计算……第四段误差分析……可以一点一点补全。”", "确定四段式结构、工作台与数据流"],
        ["2", "“127-130页，你先根据我文件夹里的pdf生成一个实验，联网多人用。”", "实现霍尔效应与多用户方案"],
        ["3", "“接着补全实验吧”“分光计吧”“再来个旋转液体吧”“示波器”“163光栅常数”“光电效应”", "逐个增加实验模块"],
        ["4", "“做成静态的吧。”", "移除后端，改为静态导出与 localStorage"],
        ["5", "“能不能上传到github上托管”“你自行上传，https://github.com/sky200746219/physics-lab 这是仓库地址”", "配置 GitHub Actions、basePath 并发布"],
        ["6", "“生成软件设计与开发文档，包含需求说明、功能阐述、AI 工具使用说明等。”", "生成本文档"],
    ],
    [1.1, 9.4, 5.9],
    font_size=7.9,
    align_center_cols={0},
)

doc.add_heading("参考与依据", level=1)
for item in [
    "《新编大学物理实验》课程教材（页面具体页码见附录 A）。",
    "Next.js 官方文档：App Router、Static Exports、basePath。",
    "GitHub Pages 与 GitHub Actions 官方文档。",
    "项目仓库：https://github.com/sky200746219/physics-lab",
    "在线站点：https://sky200746219.github.io/physics-lab/",
]:
    bullet(item)

doc.save(OUTPUT)
print("saved", OUTPUT)
