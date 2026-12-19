# 格物 · 大学物理实验工作台

一个面向大学物理实验的在线学习与数据处理网站。目前包含八个实验：

- **实验 2-22 霍尔效应测磁场**（教材第 118–121 页 / PDF 第 127–130 页）
- **实验 2-2 拉伸法测金属丝的弹性模量**（教材第 029–032 页 / PDF 第 038–041 页）
- **实验 2-31 牛顿环实验**（教材第 163–166 页 / PDF 第 172–175 页）
- **实验 2-28 玻璃折射率的测量**（教材第 149–152 页 / PDF 第 158–161 页）
- **实验 3-14 旋转液体测重力加速度**（教材第 249–253 页 / PDF 第 258–262 页）
- **实验 2-20 示波器的基础测量**（教材第 101–108 页 / PDF 第 110–117 页）
- **实验 2-29 光栅常数的测定**（教材第 154–158 页 / PDF 第 163–167 页）
- **实验 3-8 光电效应测普朗克常量**（教材第 220–224 页 / PDF 第 229–233 页）

## 设计与开发文档

- [软件设计与开发文档（PDF）](docs/软件设计与开发文档.pdf)
- [软件设计与开发文档（Word）](docs/软件设计与开发文档.docx)

文档包含需求说明、总体设计、功能阐述、实验计算模型、数据结构、测试验证、AI 工具使用说明和部署运维等内容。

![实验库首页](docs/preview-home.png)

![霍尔效应工作台](docs/preview-experiment.png)

![杨氏模量工作台](docs/preview-young.png)

![牛顿环工作台](docs/preview-newton.png)

![分光计工作台](docs/preview-spectrometer.png)

![旋转液体工作台](docs/preview-rotating.png)

![示波器工作台](docs/preview-oscilloscope.png)

![光栅工作台](docs/preview-grating.png)

![光电效应工作台](docs/preview-photoelectric.png)

## 已实现

- 实验库首页、八个实验入口
- 霍尔效应：介绍、原理图、步骤、9 组换向数据表、B / V̄H / KH 计算
- 杨氏模量：介绍、光杠杆原理图、步骤、5 次直径表、8 组加/减砝码读数表
- 杨氏模量：逐差法求 Δn、光杠杆放大公式、E 与不确定度评定
- 牛顿环：介绍、等厚干涉与牛顿环示意图、步骤、5 对暗环左右位置表
- 牛顿环：逐差法求 R、五组 R<sub>i</sub> 的平均值与标准差、k=2 扩展不确定度
- 分光计：分光计调节、反射法测顶角、最小偏向角法测玻璃折射率
- 分光计：双游标读数、角度支持十进制度或度分格式、逐次 n<sub>i</sub> 对比
- 旋转液体：旋转抛物面、6 组高度差、8 组激光光点距离
- 旋转液体：高度差法、斜率法、tanθ–n² 过原点拟合与 g 的扩展不确定度
- 示波器：6 组电压峰峰值、8 组时基法频率、7 组李萨如测频
- 示波器：U<sub>pp</sub> / U<sub>e</sub>、T / f、李萨如切点频率与相对误差对比
- 光栅：光栅方程、5 组左右一级谱线的零级与双游标读数
- 光栅：左右衍射角、d = λ/sinφ、逐次 d<sub>i</sub> 与不确定度
- 光电效应：4 条汞灯谱线的波长与截止电压、U₀–ν 直线拟合
- 光电效应：h = e·k、W = −e·b、拟合不确定度与百分误差
- 最小二乘拟合：斜率、截距、R²、残差与拟合曲线
- 不确定度分析：A/B 类分量、扩展不确定度（k = 2）
- 误差来源、注意事项、思考题自检
- 纯静态站点，无账号、无后端、无数据库
- 每个实验的数据自动保存在当前浏览器的 localStorage
- 响应式布局，手机可查看和录入数据

## 技术栈

- Next.js 15（App Router）+ React 19 + TypeScript
- 静态导出（`output: "export"`），产物在 `out/`
- KaTeX 公式渲染
- 自行实现的 SVG 拟合图，无额外图表依赖
- 浏览器 localStorage 保存实验数据

## 本地运行

要求 Node.js 20+、pnpm。

```bash
pnpm install
pnpm dev
```

打开 <http://localhost:3000>。

构建并预览静态产物：

```bash
pnpm build
pnpm start
```

`pnpm start` 会启动 `scripts/serve-static.mjs`，只负责把 `out/` 当作静态文件服务器。
同一局域网内的设备可以通过 `http://你的局域网IP:3000` 访问；如果其他设备访问不了，请检查 Windows 防火墙是否放行 3000 端口。

## 数据保存

- 修改会自动保存到当前浏览器的 localStorage，不需要登录。
- 数据按实验分别保存，每台设备、每个浏览器各存一份。
- 清除浏览器数据、使用隐私模式或换设备后，数据不会同步。
- 站点不收集、不上传任何用户数据。

## 部署到公网

构建后把 `out/` 整个目录上传到任意静态托管即可，不需要服务器、不需要数据库：

- **Cloudflare Pages**：连接 Git 仓库，构建命令 `pnpm build`，输出目录 `out`
- **Netlify**：同样设置构建命令 `pnpm build`，发布目录 `out`
- **Vercel**：Framework Preset 选 Next.js，直接导入仓库即可
- **GitHub Pages**：仓库已包含 `.github/workflows/deploy.yml`，推送到 `main` 或 `master` 后自动构建并发布
- **任意静态文件空间**：直接把 `out/` 里的文件放上去

如果只想先快速测试，可以在构建后运行：

```bash
pnpm start
```

### GitHub Pages

项目已准备好 GitHub Actions 工作流，不需要再买服务器或配置域名。

1. 在 GitHub 新建一个仓库，例如 `physics-lab`。
2. 在项目目录初始化并推送：

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/你的用户名/physics-lab.git
   git push -u origin main
   ```

3. 打开仓库的 **Settings → Pages**，把 **Build and deployment → Source** 设为 **GitHub Actions**。
4. 推送后等待 Actions 完成，访问：

   `https://你的用户名.github.io/physics-lab/`

工作流会自动判断仓库名：

- 如果仓库名是 `你的用户名.github.io`，站点部署在根路径 `https://你的用户名.github.io/`
- 其他仓库名会自动设置 `NEXT_PUBLIC_BASE_PATH=/仓库名`，避免 CSS、JS 和链接 404

注意：免费 GitHub Pages 面向公开仓库；如果仓库是私有的，需要确认当前 GitHub 套餐是否包含 Pages。

如果只想先快速测试，本地运行：

```bash
pnpm start
```

### Docker

```bash
docker compose up -d --build
```

容器使用 Nginx 提供静态文件，映射到本机 3000 端口。

## 当前边界

- 没有账号系统，数据不会跨设备同步。
- 清除浏览器数据会丢失实验数据，长期保存需自行备份。
- 误差分析目前传播的是拟合的 A 类统计分量；完整实验报告仍需按课程要求合成仪器 B 类分量。
- 目前八个实验的数据表与计算逻辑分别定制；后续实验会复用同一套页面结构，但公式配置需要逐个补充。
- 内容根据课程教材整理，公式与参数请以任课教师要求为准。
