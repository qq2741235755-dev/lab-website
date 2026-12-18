# AILab 科研课题组官网

这是一套可以自己维护的实验室网站。首次使用先在本机打开后台，改一项内容，再到前台确认。**如果只需要公开展示，做到第 4 节就可以上线，不用买服务器或域名。** 想让管理员在公网直接改站、让访客提交留言，再做第 5 节。

演示成员、机构、论文、活动和联系方式仅用于展示。发布前请换成已获授权的公开材料，核对邮箱、作者归属、论文链接和照片使用许可。即使 Git 仓库设为私有，部署到网站的文件依然可以被公众读取。

## 1. 在 Windows 上启动

安装 Node.js 24（含 npm）和 Git，重新打开 PowerShell。进入含 `package.json` 的目录，逐行运行：

```powershell
Set-Location -LiteralPath 'F:\论文的资料的阅读\做一个网址\初稿'
node -v
npm.cmd -v
npm.cmd install
npm.cmd run dev:all
```

首次安装需要联网。看到两个服务地址后，不要关闭窗口：

- 浏览网站：`http://localhost:5173/`，核心成员页：`http://localhost:5173/people`。
- 编辑网站：`http://localhost:5173/admin`，本地初始密码 `admin123`。登录前先确认显示“后端实时保存模式 / 本地 JSON”。
- 排查后端：`http://127.0.0.1:3001/api/v1/health` 应返回 `{"ok":true,"mode":"express-file"}`。若开发端口被占用，前端地址以 Vite 输出为准。
- 停止：在启动窗口按 `Ctrl+C`。重新启动只需 `npm.cmd run dev:all`。其他系统可将 `npm.cmd` 换成 `npm`。

只在自己电脑演示时才使用默认密码。本地服务默认只监听 `127.0.0.1`。修改密码：先停止服务，在**同一个窗口**设置环境变量，再启动。请使用自己生成的长随机密码，不要照抄示例，也不要放入代码、站点 JSON 或任何以 `VITE_` 开头的变量。

```powershell
$env:ADMIN_PASSWORD = '请改为自己的随机长密码'
npm.cmd run dev:all
```

| 命令 | 用途 |
| --- | --- |
| `npm run dev:all` | 一次启动 Vite 和 Express；开发时选这个 |
| `npm run dev` / `npm run server` | 单独启动前端 / 后端；默认代理 `/api`、`/uploads` 到 3001 |
| `npm test` | 在临时目录与内存数据库中测试接口，不改演示数据；Node 可能提示 SQLite 实验性警告 |
| `npm run build` | 重新生成 `dist/`；不要手改构建产物 |
| `npm run preview` | 构建后预览纯静态站，默认 `http://localhost:4173/`；不启动后端 |
| `npm start` | 构建后由 Express 同端口提供页面和接口，默认 `http://127.0.0.1:3001/`；不要与开发后端同时启动 |

## 2. 后台改站与备份

### 先看清保存位置

| 后台显示 | 实际写入 | 其他访客什么时候看到 |
| --- | --- | --- |
| 后端实时保存模式：本地 JSON | `public/data/` 和 `public/uploads/` | 本机刷新即可；公网静态站须提交 Git 并等待构建 |
| 后端实时保存模式：Cloudflare D1 | 线上数据库，含上传的图片 | 公网重新加载后可见；不会自动同步回 Git |
| 纯静态导出模式 | 当前浏览器的 localStorage 草稿 | 只有本人可见，导出并重新部署后才发布 |

前端 `src/api/client.js` 会探测 `/api/v1/health`。未发现可用后端时读取静态 JSON。**静态模式的 `admin123` 只是打开编辑器的入口，不是服务器鉴权**，访客不能借此修改远程文件。静态联系表单需使用邮箱客户端完成发送，网站不收集留言。后端模式把留言存入管理后台，不会自动发送邮件通知。

### 建议的第一次修改

1. 展开“导入 / 导出 JSON”，点击“导出完整备份”，保存 `lab-backup.json`。
2. 在“站点设置”修改实验室简称、全称、机构、Logo 三段文字、封面和联系方式，检查三栏研究方向，再点“保存修改”。简称和 Logo 文字可分别设置。
3. 在“成员管理”新增一名成员，设置英文名、身份、年级、排序和邮箱；上传头像，调整裁剪范围并确认，最后保存。也可直接填 `/images/my-photo.jpg`。头像原图上限 12 MiB，传给服务器的成品或其他图片上限为每张 1.5 MiB，支持 JPEG、PNG、GIF、WebP。
4. 在“论文管理”中每行填写一位作者，拼写与成员英文名一致，录入年份、期刊或会议、PDF 地址和 BibTeX。到 `/people` 点击该成员姓名，检查其关联论文及蓝色合作者链接。改名时也要改相应论文的作者字段。
5. “新闻动态”和“团队相册”分别维护首页新闻与 `/plog` 照片墙。打开 `/contact-us` 发送一条测试留言，在后端模式的“访客留言”中检查、标记或删除。

**备份与迁移：** 导出的是已经保存的五组公开数据，不含访客留言、登录信息或独立图片文件。恢复前先另存当前备份；可导入完整备份，也可按原文件名导入单组数据。不要将 `lab-backup.json` 直接改名为 `site.json`。请从可信来源导入，避免多人同时覆盖保存。后端一次 JSON 请求最多 8 MiB。

- 纯静态发布：分别下载 `site.json`、`people.json`、`publications.json`、`news.json` 和 `plog.json`，将需要更新的文件覆盖到 `public/data/`。也可在本地实时后台导入完整备份。静态上传的图片采用内嵌数据，体积较大，建议将大图单独放入 `public/images/`，再填写路径。
- 本地备份：独立备份 `public/images/`、`public/uploads/`、`public/papers/`。留言单独存放在 `.private/messages.json`，请妥善保管，不要移入 `public/` 或提交 Git。
- D1 备份：另做数据库备份。线上上传的图片使用 `/api/v1/uploads/...`，仅复制 JSON 到纯静态站不能迁移这些图片；请下载并改成本地图片路径，或保留原数据库和图片服务。
- 静态草稿按站点地址和部署路径隔离，不同端口、浏览器和设备之间不共享。发布后若旧草稿遮住新版，先导出备份，再从浏览器开发者工具的“应用 / 本地存储”删除当前站点的 `ailab:<部署路径>` 项并刷新。清理浏览器数据或退出无痕窗口可能丢失草稿。

## 3. 不进后台，直接编辑 JSON

用代码编辑器以 UTF-8 打开 `public/data/`，复制相近的条目改写；JSON 键名和字符串用英文双引号，最后一项不加逗号，不要写注释。`site.json` 是对象，其余四个文件是数组。不要将这些程序数据转成 GBK。

| 文件 | 主要字段与注意事项 |
| --- | --- |
| `site.json` | `shortName/name/cnName/institution`；`logo` 包含 `prefix/highlight/suffix`；`slides` 至少一张，`banner` 为内页图片；`directions` 固定三项，每项含 `title/icon/items`；联系方式含 `email/phone/address/recruitment` |
| `people.json` | `id/name/status/avatar/sortOrder`，可填 `grade/bio/researchArea/githublink/googleScholar/homepage`，`projects/honors` 为字符串数组。身份采用现有拼写，例如 `Ph.D. Student`、`Master Student`、`Graduated Student` |
| `publications.json` | `title/authors/venue/year/type/figure/abstract/pdfUrl/externalLink/bibtex`；作者为字符串数组，四位年份，类型为 `Conference` 或 `Journal` |
| `news.json` | `title/tag/publishedTime/image/summary/content`；使用 `YYYY-MM-DD HH:mm` 时间格式方便排序 |
| `plog.json` | `title/category/date/image/caption`；分类使用 `Research / Entertainment / Party / Scenery / Others` 中的一种 |

例如，成员文件中的一项可以写成：

```json
{
  "id": "lin-example",
  "name": "Lin Example",
  "status": "Ph.D. Student",
  "grade": "2026",
  "avatar": "/images/avatar1.svg",
  "email": "lin@example.org",
  "sortOrder": 10,
  "projects": [],
  "honors": []
}
```

同一数组内 `id` 必须唯一，建议使用小写英文字母、数字和短横线，创建后不要改，以免旧个人页链接失效。示例地址为 `/personal-page?id=lin-example`，也兼容 `/people/lin-example`。静态资源路径不含 `public` 或仓库名；例如 `public/papers/example.pdf` 写作 `/papers/example.pdf`。文件名大小写必须一致。上传接口不接收 PDF 或 SVG，可信的这类文件可直接放入项目再提交。

检查全部 JSON 是否能被解析，再预览：

```powershell
node -e "const fs=require('node:fs');for(const n of ['site','people','publications','news','plog']){JSON.parse(fs.readFileSync('public/data/'+n+'.json','utf8').replace(/^\uFEFF/,''));console.log(n,'OK')}"
npm.cmd run build
npm.cmd run preview
```

## 4. 让外部访客访问：GitHub + Cloudflare Pages

GitHub 负责保存代码，Cloudflare Pages 负责构建和公开访问。以下路线使用免费计划和平台提供的 `pages.dev` 地址，不需要租服务器。GitHub 仓库可为私有或公开。免费不等于无限：静态资源和函数请求规则不同，Functions 与 Workers 共用请求额度，D1 另有读写、存储等限制。流量或相册较大时要查看控制台用量，按需压缩图片；自购域名另计。

### 第一次推送

1. 在 GitHub 新建空仓库，例如 `ailab-site`，不要勾选自动初始化 README。
2. 确定 Cloudflare 项目名称，例如 `my-lab-2026`，把 `wrangler.toml` 首行配置中的 `name` 改成同名。名称使用英文小写、数字、短横线；如被占用请换名并同步修改配置。
3. 在项目目录执行以下命令。将示例仓库地址换成 GitHub 给出的实际地址；如果已有 Git 仓库或远程地址，先执行 `git status` 和 `git remote -v` 核对，不要重复添加。提交前检查暂存清单，排除私人材料、密码、访客留言和本地工作文档。

```powershell
git init
git add .
git status --short
git commit -m "Initialize lab website"
git branch -M main
git remote add origin https://github.com/YOUR-ACCOUNT/ailab-site.git
git push -u origin main
```

若 Git 提示缺少作者信息，先在本仓库运行 `git config user.name "姓名"` 和 `git config user.email "你的邮箱"`，再提交。首次推送时按提示完成 GitHub 身份验证。

### 让 Cloudflare 自动部署

1. 登录 Cloudflare 控制台，进入 **Workers & Pages**，选择创建应用，再选择 **Pages** 下的导入现有 Git 仓库入口。不要误选需要部署命令的 Workers 流程，也不要只把 `dist/` 拖进去代替 Git 集成。
2. 授权 GitHub，选择仓库和生产分支 `main`。项目名与 `wrangler.toml` 一致；项目根目录保持仓库根目录，框架预设可选 None。
3. 构建命令填 `npm run build`，输出目录填 `dist`，指定构建环境变量 `NODE_VERSION=24`。根域名部署不设置 `VITE_BASE`。保留仓库中的 `package-lock.json`、`functions/`、`shared/` 和 `public/_redirects`。
4. 保存并部署。打开控制台分配的 `https://项目名.pages.dev/`，直接刷新 `/people` 和 `/personal-page?id=mingyu-lin`。未绑定数据库时，`/api/v1/health` 应显示 `mode: "static"`。此时无需再配置线上密码或数据库。
5. 日常更新：在本地实时模式保存，或用导出的 JSON 覆盖数据文件，确认图片也已归档，再执行：

```powershell
git add public
git diff --cached --stat
git commit -m "Update team and publications"
git push
```

这组命令只提交 `public/` 下的内容；若同时改了组件、配置或函数，也要把它们加入暂存区。等部署成功后用无痕窗口核对新内容。若使用 D1，请改用下一节的发布方式。

## 5. 可选：开启 Cloudflare D1 线上编辑和留言

不需要此功能可跳过。**本项目使用 `wrangler.toml` 管理 Pages 的数据库绑定**；不要同时在控制台维护一套冲突的绑定。以下配置只对生产环境生效，避免预览分支误改正式数据。

1. 在 Cloudflare 的 D1 数据库页面新建数据库，例如 `ailab-data`，记下数据库名称和 UUID。进入数据库的 SQL 控制台，执行 `cloudflare/schema.sql` 的建表语句。如果界面一次只允许一条语句，按分号分条执行。也可在本机使用以下命令，注意 `--remote` 指向真实云端数据库，不要选错账号或数据库：

```powershell
npx.cmd wrangler login
npx.cmd wrangler d1 execute ailab-data --remote --file=cloudflare/schema.sql
```

2. 打开 Pages 项目设置，在生产环境的 **Variables and Secrets** 中新增加密密钥 `ADMIN_PASSWORD`。设置独立强密码，保存；不要将密码提交到 Git。云端未设置该密钥时，管理登录会被拒绝，并不会使用本地默认密码。
3. 在 `wrangler.toml` 中取消末尾四行注释，替换数据库名和 UUID。例如：

```toml
[[env.production.d1_databases]]
binding = "DB"
database_name = "ailab-data"
database_id = "这里换成控制台显示的真实 UUID"
```

4. 执行 `git add wrangler.toml`、`git commit -m "Bind production D1"` 和 `git push`。等待新部署完成；以后只改密钥也需要重新部署。访问生产域名的 `/api/v1/health`，应返回 `{"ok":true,"mode":"cloudflare-d1"}`。在 `/admin` 用新密码登录，检查模式、试改一项、另开浏览器核对，并测试留言。
5. **首次读取时按数据集初始化**：函数从本次部署的 `/data/*.json` 填充空白数据库。初始化后，更新 Git 中的 JSON 不会覆盖已初始化的 D1 记录，即使你删除了全部成员也是如此。后续以线上后台为准；需要同步本地数据时，先导出线上备份，再导入本机的完整备份或单个同名文件。导入不会自动上传本地图片，新增的 `/uploads/...` 仍须随代码发布。

如需退回纯静态方式，先导出线上数据、迁移图片并单独备份数据库；将公开内容覆盖到 `public/`，注释 D1 绑定后再推送。不要在未备份时直接删除数据库。

## 6. 备选：仅使用 GitHub Pages

GitHub Free 的此方案使用公开仓库。与上一方案二选一即可；为避免误发布第二份网站，内置工作流默认跳过未启用的仓库。

1. 仓库 **Settings / Pages / Build and deployment**，将 Source 设置为 **GitHub Actions**。
2. 在 **Settings / Secrets and variables / Actions / Variables** 新建仓库变量 `DEPLOY_GH_PAGES`，值填 `true`。以后推送 `main` 就会运行 `.github/workflows/deploy-gh-pages.yml`。也可直接在 Actions 选择 **Publish GitHub Pages / Run workflow** 手动发布。
3. 工作流从 Pages 配置读取部署路径，普通项目使用 `VITE_BASE=/仓库名/`，根站点使用 `/`。它只在该工作流中复制 `dist/index.html` 为 `dist/404.html`，让直接打开成员页等深层链接时仍能启动应用；GitHub 对这类刷新请求仍可能返回 HTTP 404 状态。不要把此文件放到 Cloudflare 的 `public/`。
4. 从 Actions 部署结果打开网址，如 `https://YOUR-ACCOUNT.github.io/ailab-site/`。该平台不运行 Express 或 Pages Functions，所以没有实时后台和留言库。

本机检查子路径时，在新 PowerShell 窗口运行以下命令；结束后按 `Ctrl+C` 并关闭该窗口，避免后续根路径构建沿用此变量。

```powershell
$env:VITE_BASE = '/ailab-site/'
npm.cmd run build
npm.cmd run preview
```

## 7. 常见问题

| 现象 | 处理方法 |
| --- | --- |
| PowerShell 禁止运行 npm.ps1 | 使用本文的 `npm.cmd`，不必全局放宽执行策略。提示找不到命令时，检查 Node 安装并重开终端。 |
| 打开 HTML 一片空白 | 不要双击 `dist/index.html`；使用预览命令和 HTTP 地址。检查部署路径、构建日志、浏览器网络面板中 JS 和 JSON 的响应。 |
| 想写入本地文件却看到静态模式 | 确认运行的是 `dev:all` 而非 `preview`。检查 3001 健康接口，重启后刷新页面。`PORT` 改动时同步调整 Vite 代理。 |
| 线上数据和仓库不一致 | 先看后台模式，再查最近一次部署、浏览器草稿或 D1 是否已初始化。客户端不会自动把草稿同步进后端。 |
| 线上登录失败、提示 401 / 429 / 503 | 检查生产密钥、绑定名称 `DB`、建表结果和部署环境。登录凭证有效期 8 小时，本地重启后也须重新登录。每个 IP 每分钟最多 12 次登录尝试、5 次留言请求，超限后等下一分钟。 |
| 上传失败或图片不显示 | 检查格式、1.5 MiB 上限、路径大小写和文件是否已提交。浏览器草稿空间有限，内嵌大图改用独立文件。含大量内嵌图片的记录也可能超过 D1 单行限制。 |
| 成员没有关联论文 | 确认 `authors` 是数组，英文名没有额外空格、拼写或大小写差异；同名成员建议使用可区分的署名。 |
| 联系表单没收到邮件 | 动态站在后台查看留言；静态站必须在本机邮件应用中再次发送。请把演示邮箱替换为真实地址。 |
| GitHub 工作流显示 skipped | 若只用 Cloudflare，这是预期行为。要启用 GitHub Pages，请按第 6 节设置仓库变量并重新触发。 |

## 8. 维护入口

- 界面与路由：`src/`；前端的后端探测、浏览器草稿及静态资源路径处理：`src/api/client.js`。
- 接口：`shared/api.js` 统一校验、鉴权、查询和写入逻辑；`server/index.js` 实现本地原子文件保存；`functions/api/[[path]].js` 实现 Pages 和 D1 存储；`server/api.test.js` 为接口测试。测试使用本地 SQLite 验证 SQL，不能替代实际云端部署验收。
- 公开读取：`GET /api/v1/health`、`/site`、`/people`、`/people/:id`、`/publications`、`/news`、`/plog`，后六项同样带 `/api/v1` 前缀。`POST /api/v1/messages` 用于访客留言。
- 管理接口：`POST /api/v1/auth/login` 提交 JSON 密码换取令牌；写入时附带 `Authorization: Bearer <token>`。站点用 `PUT /site`，列表用 `POST /资源`、`PUT /资源/:id` 和 `DELETE /资源/:id`。上传用 `POST /upload`，表单字段名 `file`；完整恢复用 `PUT /backup`。均以前缀 `/api/v1` 调用。
- 官方资料：Cloudflare Pages 文档中的 Git integration、Wrangler configuration、Functions pricing；Cloudflare D1 文档中的 Pricing 和 Limits；GitHub Docs 中的 Using custom workflows with GitHub Pages。平台菜单或额度可能变化，以账号控制台为准。

本文主文件使用 UTF-8 BOM。旧版 Windows 编辑器如显示乱码，请打开同目录 `README-GBK.txt`。
