from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"

# Crop the home page screenshot to a readable cover image.
home = Image.open(DOCS / "preview-home.png")
home.crop((0, 0, home.width, min(1100, home.height))).save(DOCS / "design-home.png")

W, H = 1600, 1040
canvas = Image.new("RGB", (W, H), "#F7F4EC")
draw = ImageDraw.Draw(canvas)

FONT = "C:/Windows/Fonts/msyh.ttc"
FONT_BOLD = "C:/Windows/Fonts/msyhbd.ttc"


def font(size, bold=False):
    return ImageFont.truetype(FONT_BOLD if bold else FONT, size)


def box(x, y, w, h, title, lines, accent="#0D5C54", fill="#FFFDF8", title_size=30, body_size=22):
    draw.rounded_rectangle((x, y, x + w, y + h), radius=18, fill=fill, outline=accent, width=3)
    draw.text((x + 22, y + 15), title, font=font(title_size, True), fill=accent)
    ty = y + 58
    for line in lines:
        draw.text((x + 22, ty), line, font=font(body_size), fill="#29403B")
        ty += 32


def arrow(x1, y1, x2, y2, color="#0D5C54", width=4):
    draw.line((x1, y1, x2, y2), fill=color, width=width)
    # small arrow head
    if x2 > x1 and abs(y2 - y1) < 2:
        draw.polygon([(x2, y2), (x2 - 14, y2 - 8), (x2 - 14, y2 + 8)], fill=color)
    elif y2 > y1 and abs(x2 - x1) < 2:
        draw.polygon([(x2, y2), (x2 - 8, y2 - 14), (x2 + 8, y2 - 14)], fill=color)
    elif x2 < x1 and abs(y2 - y1) < 2:
        draw.polygon([(x2, y2), (x2 + 14, y2 - 8), (x2 + 14, y2 + 8)], fill=color)


# Header
draw.text((60, 34), "静态版系统架构与数据流", font=font(48, True), fill="#0D5C54")
draw.text((62, 98), "格物 · 大学物理实验工作台", font=font(25), fill="#6A7C75")

# User browser
box(60, 170, 280, 280, "用户浏览器", ["打开实验页面", "输入测量数据", "查看结果与图表"], accent="#8A6A36")
arrow(342, 310, 426, 310, color="#8A6A36")
draw.text((340, 266), "HTTPS", font=font(18), fill="#8A6A36")

# GitHub Pages container
draw.rounded_rectangle((430, 145, 940, 610), radius=22, fill="#F1F7F2", outline="#0D5C54", width=4)
draw.text((456, 162), "GitHub Pages 静态托管", font=font(33, True), fill="#0D5C54")
draw.text((456, 206), "https://sky200746219.github.io/physics-lab/", font=font(19), fill="#5E736B")

box(465, 250, 440, 90, "静态页面", ["HTML / CSS / JS"], accent="#0D5C54", title_size=24, body_size=18)
box(465, 365, 440, 90, "React 客户端组件", ["表格、输入、结果与 SVG 图表"], accent="#0D5C54", title_size=24, body_size=18)
box(465, 480, 205, 92, "计算模块", ["lib/*.ts"], accent="#0D5C54", title_size=22, body_size=18)
box(700, 480, 205, 92, "本地草稿", ["localStorage"], accent="#0D5C54", title_size=22, body_size=18)
arrow(685, 342, 685, 362)
arrow(685, 457, 685, 477)
arrow(570, 457, 570, 477)
arrow(805, 457, 805, 477)

# GitHub Actions / Git
box(1040, 170, 460, 180, "GitHub Actions", ["pnpm install → pnpm build", "生成 out/ 静态产物", "自动部署到 Pages"], accent="#8A6A36", title_size=32, body_size=22)
box(1040, 400, 460, 170, "Git 仓库 main", ["Next.js 源码", "工作流与文档"], accent="#0D5C54", title_size=30, body_size=22)
arrow(1270, 400, 1270, 352, color="#8A6A36")
arrow(1040, 250, 946, 250, color="#8A6A36")
draw.text((956, 220), "部署", font=font(19), fill="#8A6A36")

# Development band
draw.rounded_rectangle((60, 650, 1520, 960), radius=22, fill="#EEE8D8", outline="#C9BFAA", width=2)
draw.text((84, 672), "开发阶段辅助工具（不参与线上运行）", font=font(29, True), fill="#5C4A2E")
items = [
    ("DeepSeek 编程助手", "代码生成 / 重构 / 测试 / 文档"),
    ("PDF 渲染 + OCR", "从扫描教材页提取内容"),
    ("Playwright + Edge", "桌面与移动端浏览器验证"),
    ("人工复核", "教材公式、数据与发布决策"),
]
for index, (title, detail) in enumerate(items):
    x = 86 + (index % 2) * 710
    y = 730 + (index // 2) * 100
    draw.rectangle((x, y, x + 672, y + 78), fill="#FBF8EF", outline="#D7CDBB", width=2)
    draw.text((x + 18, y + 12), title, font=font(23, True), fill="#5C4A2E")
    draw.text((x + 18, y + 44), detail, font=font(19), fill="#75664F")

draw.text((60, 1002), "运行时无后端、无数据库、无 AI 调用；用户数据只保存在浏览器本地。", font=font(20), fill="#6A7C75")

canvas.save(DOCS / "design-architecture.png")
print("saved", DOCS / "design-architecture.png")
print("saved", DOCS / "design-home.png")
