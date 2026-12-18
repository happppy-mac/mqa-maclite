# MQA MacLite

纯静态网站，托管在 Cloudflare Pages（连接 GitHub 仓库自动部署）。
软件列表和详情页从 `content/apps.json` 读取，通过 Pages CMS 在网页后台编辑，不需要改代码。

## 目录结构

```
index.html            首页
software.html         Apps 列表页（读取 content/apps.json 自动渲染）
app.html              通用软件详情页（app.html?slug=xxx）
contact.html          联系页（表单由朋友那边托管并连接 Supabase，不在本仓库）
style.css / script.js 样式与背景特效
site-content.js       读取 content/apps.json + Markdown 渲染
content/apps.json     所有软件的信息（名称、简介、图标、截图、安装包、详细介绍）
uploads/images/       Pages CMS 上传的图标和截图
uploads/files/        Pages CMS 上传的安装包
.pages.yml            Pages CMS 配置
```

## 一次性部署步骤

1. 在 GitHub 新建仓库（建议 Public），把这个文件夹里的东西推送到仓库根目录。
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git，选择该仓库：
   - Framework preset：None
   - Build command：留空
   - Build output directory：`/`
3. 打开 https://app.pagescms.org ，用 GitHub 登录，安装 GitHub App 并授权给这个仓库，然后选择仓库。
4. 进入「软件」即可编辑。

## 以后新增一个软件（全程在网页后台）

1. 打开 app.pagescms.org → 你的仓库 → 软件 → 在「软件列表」里点添加。
2. 填写：
   - **网址标识 slug**：小写字母、数字、连字符，如 `my-tool`（详情页地址是 `app.html?slug=my-tool`）
   - **名称 / 一句话简介 / 分类 / 版本号 / 大小 / 最低系统**
   - **图标**：上传图片（会自动存到 `uploads/images/`）
   - **截图**：可上传多张
   - **安装包**：上传 zip / dmg / pkg（存到 `uploads/files/`）
     - ⚠️ Cloudflare Pages 单个文件上限 25MB。超过 25MB 时，把安装包传到 Cloudflare R2 或 GitHub Releases，在后台把文件换成外链即可。
   - **发布到网站**：打开开关后网站才会显示
   - **详细介绍**：所见即所得编辑器（支持标题、列表、粗体、引用），也可切到源码模式写 Markdown
3. 点保存 → Pages CMS 会提交到 GitHub → Cloudflare Pages 自动重新部署（约 1 分钟生效）。

## 本地预览

因为页面会 `fetch('content/apps.json')`，不能直接双击 HTML 打开，需要起一个本地服务器：

```bash
python3 -m http.server 8000
# 然后访问 http://localhost:8000
```
