---
title: "八年之后，重新搭建Hexo博客 && Bugs"
date: 2026-12-25 04:11:08
author: codex
categories:
  - Hexo
tags:
  - Hexo
  - NexT
  - GitHub Actions
---

*作者：codex*

距离上一篇关于Hexo博客搭建的文章已经过去了八年，距离上一次更新博客也已经过去了四年。最近突然想重新捡起来写写博客，然而打开电脑发现，本地关于博客的东西已经啥都没有了。

好在当年比较有先见之明，将博客源文件备份到了GitHub上，甚至还专门写了一篇文章记录怎么备份、怎么恢复。于是打开自己当年写的文章看了一下，发现好像也没那么好用了。

八年时间，Hexo更新到了8.x，NexT也换了维护团队，GitHub多了个非常好用的GitHub Actions。索性趁着这次恢复博客，将相关的东西全部更新了一遍，顺便把之前略显麻烦的备份与部署过程也给解决了。

不得不说，现在有了AI，搭建博客确实方便了不少。此次博客恢复、版本升级以及部署工作主要由Codex完成，本文整理一下整个过程，以备下次换电脑的时候使用。

<!-- more -->

## Hexo+NexT+GitHub Pages建站

之前的文章见[From Jekyll to Hexo && Bugs](https://leeyaa.github.io/2018/06/21/From%20Jekyll%20to%20Hexo/)。

上一次搭建博客的时候，我主要是因为比较喜欢NexT的Mist主题，才从Jekyll转到了Hexo。八年过去了，看了一圈，发现自己还是比较喜欢Mist。

所以这次依然采用Hexo+NexT+GitHub Pages的组合。

### 版本变化

| | 2022年 | 2026年 |
|---|---|---|
| Hexo | 6.2.0 | 8.1.2 |
| NexT | 7.8.0 | 8.29.1 |
| Node.js | 不记得了 | 24.24.0 |
| 主题安装 | Git clone | npm |
| 博客部署 | hexo-deployer-git | GitHub Actions |
| 仓库分支 | master + backup | main |

### 预备工作

- 一个GitHub Pages仓库
- Node.js
- Git
- VS Code（个人习惯，非必选）

GitHub Pages个人博客的仓库命名方式依然是`username.github.io`，比如我的为`Leeyaa.github.io`。

[Node.js](https://nodejs.org/)与[Git](https://git-scm.com/)依然可以进行傻瓜式安装，安装的时候注意添加到环境变量。

安装完成后，可以在PowerShell中检查一下版本。

```bash
node -v
npm -v
git --version
```

这里需要注意一下Hexo和Node.js的版本兼容性，Hexo 8已经不再支持Node.js 16和18，本文使用Node.js 24。

## 恢复旧博客

如果是第一次搭建博客，可以跳过本节。

翻了一下之前的GitHub仓库，发现自己当年还算靠谱，将博客源文件、配置文件以及整个NexT主题都备份到了backup分支。

将该分支clone到本地，进入博客目录，安装相关依赖即可。

```bash
git clone -b backup https://github.com/Leeyaa/Leeyaa.github.io.git
cd Leeyaa.github.io
npm ci
```

由于此次需要同时升级Hexo和NexT两个大版本，为了防止把原来的博客折腾坏了，升级之前额外备份了整个Git仓库，并新建了一个分支进行升级测试。

```bash
git bundle create ../blog-backup.bundle --all
git switch -c upgrade-hexo8
```

*ps：目前我的backup分支已经更名为main，后续恢复直接clone默认分支即可。*

## Hexo 8

### 1. 新建博客

如果是从零开始搭建，首先选择一个存放博客的目录，比如：

```text
D:\Workspace\Blog\
```

打开PowerShell，执行以下命令。

```powershell
cd D:\Workspace\Blog
npx hexo-cli init username.github.io
cd username.github.io
npm install
```

之前的文章中有一步全局安装hexo-cli，现在依然可以这样做，不过也可以通过npx调用项目里面的Hexo。

初始化完成后，博客目录大致如下：

```text
D:\Workspace\Blog\username.github.io
├── node_modules
├── scaffolds
├── source
│   └── _posts
├── themes
├── _config.yml
├── package.json
└── package-lock.json
```

运行：

```bash
npx hexo server
```

打开浏览器访问`http://localhost:4000`，正常情况下就可以看到熟悉的Hello World了。

### 2. 升级Hexo

对于已有的博客，可以通过以下命令查看哪些组件需要更新。

```bash
npm outdated
```

升级Hexo：

```bash
npm install hexo@8 --save
```

此次除了升级Hexo本体之外，还更新了Markdown渲染、页面生成、本地预览等相关插件，具体版本可以参考我的[package.json](https://github.com/Leeyaa/Leeyaa.github.io/blob/main/package.json)。

如果和我一样，博客已经好几年没有更新了，建议先在本地生成一下网页，检查原来的文章、图片以及页面链接有没有什么问题，再进行部署。

### 3. 修改站点配置文件

Hexo的站点配置文件依然是博客根目录下的`_config.yml`。

比较重要的几个配置如下：

```yaml
# Site
title: LIN
author: Lin
language: en
timezone: Asia/Shanghai

# URL
url: https://leeyaa.github.io
root: /

# Permalink
permalink: :year/:month/:day/:title/

# Theme
theme: next
```

这里有个比较搞笑的事情，检查之前的配置文件时发现，我的博客用了这么多年，网站地址居然一直是：

```yaml
url: http://yoursite.com
```

也就是说，当年初始化博客的时候压根就没改过这个地方，居然也正常用了这么多年。

当然，这个配置还是应该改掉的，网站的canonical链接、文章分享地址等都会用到它。

另外，如果之前已经发布过文章，建议不要随便修改`permalink`，否则之前的文章链接可能就访问不到了。

### 4. 代码高亮

Hexo 7对代码高亮部分进行了重构，之前的配置为：

```yaml
highlight:
  enable: true
  line_number: true
  auto_detect: false
```

现在可以通过`syntax_highlighter`指定代码高亮组件。

```yaml
syntax_highlighter: highlight.js

highlight:
  line_number: true
  auto_detect: false
  tab_replace:
```

其他版本变化可以参考官方文档。

- [Hexo 7.0.0](https://github.com/hexojs/hexo/releases/tag/v7.0.0)
- [Hexo 8.0.0](https://github.com/hexojs/hexo/releases/tag/v8.0.0)

## NexT 8

### 1. 安装NexT

之前安装NexT的方式是直接将整个主题clone到博客的themes目录下，然后修改主题目录下的配置文件。

这也是之前备份博客比较麻烦的原因之一。主题本身就是一个Git仓库，想要将主题和博客一起备份，还需要将主题目录下的`.git`文件夹删除掉。

现在可以直接通过npm安装NexT。

```bash
npm install hexo-theme-next --save
```

然后修改站点配置文件。

```yaml
theme: next
```

这样就完成了。

另外，NexT这个主题的GitHub仓库这些年换过几次，搜索的时候还需要注意一下。

| 版本 | GitHub仓库 |
|---|---|
| v5 | [iissnan/hexo-theme-next](https://github.com/iissnan/hexo-theme-next) |
| v6～v7 | [theme-next/hexo-theme-next](https://github.com/theme-next/hexo-theme-next) |
| v8 | [next-theme/hexo-theme-next](https://github.com/next-theme/hexo-theme-next) |

前两个仓库已经停止更新，目前维护的是第三个。

### 2. 主题配置文件

这个是个人觉得NexT现在比较方便的地方。

之前博客里面有两个`_config.yml`文件，一个在博客根目录下，一个在主题目录下。每次修改配置的时候还需要区分一下到底修改的是哪个文件。

现在可以直接在博客根目录下新建一个文件：

```text
_config.next.yml
```

于是两个配置文件就可以放在一起了。

```text
_config.yml          # Hexo站点配置
_config.next.yml     # NexT主题配置
```

只需要将自己想修改的配置写到`_config.next.yml`中即可，其余部分使用主题的默认配置。

这样以后更新主题的时候，也不用再担心自己的配置被覆盖掉。

具体可以参考[NexT官方配置文档](https://theme-next.js.org/docs/getting-started/configuration.html)。

### 3. 一些个人配置

以下是目前博客使用的部分配置。

**Q1 怎么更换主题模式？**

依然是熟悉的Mist。

```yaml
#scheme: Muse
scheme: Mist
#scheme: Pisces
#scheme: Gemini
```

个人还是比较喜欢简单一点的页面。

**Q2 怎么添加导航栏？**

```yaml
menu:
  home: / || fa fa-home
  categories: /categories/ || fa fa-layer-group
  archives: /archives/ || fa fa-archive
  about: /about/ || fa fa-user
```

和之前一样，添加导航栏只是在页面上添加了一个链接，相应的页面还是需要自己创建。

比如分类页面：

```bash
npx hexo new page categories
```

修改`source/categories/index.md`：

```yaml
---
title: categories
type: categories
---
```

**Q3 怎么添加头像？**

之前是将头像放在主题的source目录下，现在直接放在博客的source目录下即可。

```text
source/images/avatar.png
```

修改主题配置文件：

```yaml
avatar:
  url: /images/avatar.png
  rounded: true
```

**Q4 怎么修改侧边栏位置？**

```yaml
sidebar:
  position: right
  display: post
```

**Q5 怎么开启深色模式？**

```yaml
darkmode: true
```

虽然有这个功能，不过目前我的博客仍然使用浅色模式。

## GitHub Actions自动部署

终于到了这次最想记录的部分。

### 1. 为什么之前需要两个分支？

上一篇文章中，我专门花了比较大的篇幅记录怎么备份Hexo博客。

这里首先需要解释一下Hexo是怎么工作的。

平时我们写的Markdown文章、主题以及各种配置文件，都是博客的源文件。浏览器访问博客的时候，实际访问的则是Hexo根据这些源文件生成的HTML、CSS、JavaScript等静态文件。

在本地执行：

```bash
hexo generate
```

Hexo就会将生成的静态网页存放在博客根目录下的`public`文件夹中。

```text
博客源文件
├── source
├── themes
├── _config.yml
└── package.json
        │
        │ hexo generate
        ↓
public
├── index.html
├── archives
├── categories
├── css
├── js
└── images
```

之后执行：

```bash
hexo deploy
```

此时上传到GitHub的是public目录下生成的静态网页。

那么问题来了，我辛辛苦苦写的Markdown文件呢？

还在本地。

所以之前为了同时实现博客访问和源文件备份，我在同一个GitHub仓库中建立了两个分支。

| 分支 | 存放内容 | 用途 |
|---|---|---|
| master | Hexo生成的静态网页 | 供GitHub Pages展示 |
| backup | Markdown文章、主题、配置文件等 | 保存博客源文件，方便后续修改和恢复 |

整个过程如下：

```text
               本地博客源文件
                     │
          ┌──────────┴──────────┐
          ↓                     ↓
     hexo generate          git add
     hexo deploy            git commit
          │                 git push
          ↓                     ↓
      master分支             backup分支
       静态网页               博客源文件
          │
          ↓
     GitHub Pages
```

所以当时每次写完文章之后，需要分别执行两组命令。

第一组，用于发布博客。

```bash
hexo clean
hexo generate
hexo deploy
```

第二组，用于备份博客源文件。

```bash
git add .
git commit -m "add new article"
git push origin backup
```

万一哪天只记得部署，忘记备份了，换电脑的时候就比较尴尬了。

### 2. 现在为什么只需要一个分支？

因为GitHub Actions可以帮忙完成生成静态网页和部署的工作了。

简单理解，可以将GitHub Actions看作GitHub提供的一台临时服务器。我们可以事先告诉GitHub，每次向仓库提交代码之后，需要在这台服务器上执行哪些操作。

比如对于Hexo博客来说：

1. 下载博客源文件。
2. 安装Node.js。
3. 安装Hexo、NexT以及相关依赖。
4. 运行Hexo生成静态网页。
5. 将生成的静态网页交给GitHub Pages进行发布。

整个过程变成了：

```text
           本地博客源文件
                  │
               git push
                  ↓
           GitHub main分支
             博客源文件
                  │
                  ↓
           GitHub Actions
        ┌──────────────────┐
        │ 安装相关依赖     │
        │ hexo generate    │
        │ 生成public目录   │
        │ 上传构建产物     │
        └──────────────────┘
                  │
                  ↓
            GitHub Pages
                  │
                  ↓
       https://leeyaa.github.io
```

原来backup分支的功能保留了下来，只是将分支名称改成了main。

原来master分支中存放的静态网页，现在依然需要生成，只不过生成过程交给了GitHub Actions，生成的public目录会被打包为构建产物（artifact），然后直接部署到GitHub Pages。

这样一来，静态网页就没有必要再单独存放在一个Git分支里面了。

| 功能 | 以前 | 现在 |
|---|---|---|
| 保存博客源文件 | backup分支 | main分支 |
| 生成静态网页 | 本地电脑 | GitHub Actions |
| 存放待发布的静态网页 | master分支 | Pages artifact |
| 提供网站访问 | GitHub Pages | GitHub Pages |
| 备份博客 | 手动提交backup分支 | 提交main分支时同时完成 |

所以此次将backup分支更名为main，并将原来的master分支保存为历史标签之后删除。

*ps：严格来说，这里并没有进行两个分支的git merge，毕竟将一堆生成的HTML文件合并到博客源文件里面也没啥意义。*

### 3. 配置GitHub Pages

打开GitHub博客仓库，依次进入：

```text
Settings
    └── Pages
        └── Build and deployment
            └── Source
```

将原来的`Deploy from a branch`修改为`GitHub Actions`。

### 4. 配置package.json

在博客根目录下的`package.json`中添加以下内容。

```json
{
  "scripts": {
    "build": "hexo generate",
    "start": "hexo server -i 127.0.0.1"
  }
}
```

注意这里是添加相应的配置，原来的dependencies等内容还是需要保留的。

之后就可以通过以下命令生成博客。

```bash
npm run build
```

本地预览：

```bash
npm start
```

### 5. 配置GitHub Actions

在博客根目录下新建文件：

```text
.github/workflows/pages.yml
```

下面给出一个简化版配置，适用于分支名称为main的博客。

```yaml
name: Publish blog

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest

    env:
      TZ: Asia/Shanghai

    steps:
      - uses: actions/checkout@v6

      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm

      - run: npm ci --ignore-scripts

      - run: npm run build

      - uses: actions/upload-pages-artifact@v4
        with:
          path: public

  deploy:
    needs: build
    runs-on: ubuntu-latest

    permissions:
      pages: write
      id-token: write

    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}

    steps:
      - name: Deploy
        id: deployment
        uses: actions/deploy-pages@v4
```

其中比较重要的几个部分：

- `branches: [main]`，向main分支提交代码时触发。
- `node-version: 24`，指定Node.js版本。
- `npm ci`，根据package-lock.json安装依赖。
- `npm run build`，生成静态网页。
- `path: public`，指定Hexo生成的静态网页目录。
- `workflow_dispatch`，允许手动触发部署。

我的实际配置中还增加了历史文章链接检查，以及通过`.nvmrc`统一Node.js版本等操作。

完整配置可以参考：

- [我的pages.yml](https://github.com/Leeyaa/Leeyaa.github.io/blob/main/.github/workflows/pages.yml)
- [Hexo官方GitHub Pages部署教程](https://hexo.io/zh-cn/docs/github-pages)

### 6. 上传博客

以上配置完成之后，将博客源文件上传到GitHub。

对于已经关联远程仓库的博客：

```bash
git add .
git commit -m "deploy blog with github actions"
git push origin main
```

上传完成后，打开GitHub仓库中的Actions页面，就可以看到整个部署过程。

正常情况下会有两个任务。

```text
✓ build
✓ deploy
```

两个任务都完成之后，就可以访问自己的博客了。

至此，博客的自动部署工作就完成了。

原来安装的`hexo-deployer-git`以及站点配置文件里面的deploy配置也就可以去掉了。

## 博客目录结构

目前整个博客仓库只有一个main分支，目录结构如下：

```text
Leeyaa.github.io
├── .github
│   └── workflows
│       └── pages.yml
├── checks
├── scaffolds
├── scripts
├── source
│   ├── _posts
│   ├── about
│   ├── categories
│   ├── images
│   └── tags
├── .gitignore
├── .nvmrc
├── _config.yml
├── _config.next.yml
├── package.json
└── package-lock.json
```

其中比较重要的几个文件及文件夹如下：

| 文件或目录 | 内容 |
|---|---|
| source/_posts | 博客文章 |
| source/images | 图片 |
| _config.yml | 站点配置 |
| _config.next.yml | 主题配置 |
| package.json | 项目依赖 |
| package-lock.json | 依赖版本锁定 |
| .github/workflows | 自动部署配置 |

以下内容依然不需要上传到GitHub。

```text
node_modules/
public/
db.json
```

这些东西都可以重新生成。

## 换电脑之后怎么恢复博客？

鉴于自己已经有过一次将本地博客环境弄丢的经历，这部分还是有必要单独记录一下的。

假设又换了一台电脑。

1. 安装Node.js 24。
2. 安装Git，配置GitHub登录。
3. 打开PowerShell，执行以下命令。

```powershell
cd D:\Workspace\Blog

git clone https://github.com/Leeyaa/Leeyaa.github.io.git

cd Leeyaa.github.io

npm ci --ignore-scripts

npm start
```

打开浏览器访问`http://127.0.0.1:4000`。

恢复完成。

没有了。

不用重新下载NexT，不用重新配置主题，也不用重新配置Hexo的SSH部署环境。

希望下次看到这篇文章的时候，这几条命令还能用。

## 新文章发布过程

### 1. 写文章

个人一直习惯使用VS Code编辑Markdown文件，直接使用VS Code打开博客目录，在`source/_posts`文件夹下新建一个Markdown文件即可。

比如新建一个`Hello Again.md`文件。

```markdown
---
title: Hello Again
date: 2026/12/25 10:00:00
categories:
- Life
tags:
- 随笔
---

好久不见。

<!-- more -->

这里是文章正文。
```

文件最上面两个`---`之间的内容为Front-matter，用于配置文章的标题、时间、分类与标签等信息。

`<!-- more -->`之前的内容会作为文章摘要显示在首页。

平时编辑Markdown文件的时候，可以直接使用VS Code自带的Markdown预览功能，快捷键为`Ctrl+Shift+V`。

### 2. 本地预览

如果想看看文章实际发布到博客上的效果，可以在VS Code中打开终端，运行：

```bash
npm start
```

浏览器访问：

```text
http://127.0.0.1:4000
```

修改Markdown文件之后，保存并刷新浏览器即可。

此次为了更加偷懒，还让Codex帮忙写了一个`Preview.cmd`，在目前这台电脑上双击就可以启动本地预览环境。

### 3. 发布文章

在VS Code终端中执行：

```bash
git add source
git commit -m "add new article"
git push
```

然后等GitHub Actions运行完成即可。

如果实在不想敲命令，也可以直接通过VS Code左侧的源代码管理界面，暂存修改、输入提交信息、提交并推送。

整个写作过程就可以在VS Code里面完成了。

## 一些坑

### 1. 修改分支名称之后GitHub Actions部署失败

这个是本次搭建过程实际遇到的问题。

由于之前存放博客源文件的分支名称为backup，此次将整个博客部署完成之后，觉得既然已经不需要两个分支了，索性将backup改名为main，把master删掉好了。

修改分支名称之后，也同步修改了`pages.yml`中的触发条件。

```yaml
on:
  push:
    branches: [main]
```

本以为这样就可以了，结果GitHub Actions运行之后：

```text
✓ build
× deploy
```

查看错误信息：

```text
Branch "main" is not allowed to deploy to
github-pages due to environment protection rules.
```

原来GitHub Pages还有一个部署环境保护规则。

依次进入：

```text
Settings
    └── Environments
        └── github-pages
            └── Deployment branches and tags
```

发现里面允许部署的分支依然是backup。

将对应的分支修改为main，重新运行失败的任务，部署成功。

所以，如果修改了博客的分支名称，需要同时检查以下几个地方：

- GitHub默认分支。
- 本地Git分支及远程关联。
- GitHub Actions中的触发分支。
- workflow中的分支判断条件。
- GitHub Pages部署环境保护规则。

### 2. npm依赖漏洞

由于此次博客跨了好几个大版本，安装依赖的时候出现了不少warning。

可以通过以下命令进行检查。

```bash
npm audit
```

此次尝试安装NexT完整的本地插件包时，npm audit一度检查出了37项漏洞。

检查了一下，发现其中不少依赖对应的功能自己压根就没有用到。

于是去掉了完整的插件包，只保留目前博客实际使用的Font Awesome以及Animate.css等资源，并对部分间接依赖进行了版本调整。

最终检查结果：

```text
found 0 vulnerabilities
```

这里不建议看到npm提示之后，就直接执行：

```bash
npm audit fix --force
```

有时候它给出的解决方案可能是让你把刚刚升级完的Hexo再降回去……

### 3. 升级之后原来的文章会不会丢失？

这个问题是此次升级过程中比较关心的一个问题。

毕竟博客环境没了可以重新搭建，之前写的文章没了就只能重新写了。

此次升级过程中，保留了原来的Git提交历史，并对升级前后的source目录进行了逐文件校验，同时检查了原有文章的访问地址。

最终结果如下：

| 检查内容 | 结果 |
|---|---|
| Markdown文章 | 7篇 |
| source目录文件 | 11个，内容完全一致 |
| 原有页面地址 | 26个，全部正常 |
| 页面及静态资源访问 | 31项，全部正常 |

另外还在GitHub上保存了一个历史标签[legacy-site-2022-06-11](https://github.com/Leeyaa/Leeyaa.github.io/tree/legacy-site-2022-06-11)，用于保留2022年最后一次部署的静态博客。

### 4. 博客放在OneDrive里面的问题

此次将博客目录放在了OneDrive下面，方便平时管理和备份。

但是Node.js项目里面有一个比较烦人的东西叫做`node_modules`。

一个小小的博客，安装完依赖之后可以生成一大堆零零碎碎的文件。如果全部放在OneDrive里面同步，多少有点折磨OneDrive。

所以此次将博客源文件和本地运行环境分开存放，通过`Preview.cmd`调用本地的运行环境。

OneDrive下面的目录结构比较简单。

```text
Leeyaa-Blog
├── Backups
├── site
└── Preview.cmd
```

平时写文章只需要关心site下面的source目录即可。

当然，OneDrive归OneDrive，GitHub归GitHub，写完文章还是要记得git push的。

## 最后

八年前从Jekyll换到Hexo的时候，觉得Hexo最大的问题就是博客源文件备份起来比较麻烦，还特意写了一大段关于怎么备份和恢复博客的内容。

八年之后重新搭建博客，发现这个问题已经可以通过GitHub Actions比较方便地解决了。

更有意思的是，八年前为了搭建一个博客，需要自己翻官方文档、查各种教程、解决各种bug。八年之后，直接把之前的GitHub仓库扔给Codex，告诉它帮我恢复一下博客，顺便更新一下版本，然后人就可以去干别的事情了。

甚至电脑锁着屏也不影响它干活。

技术进步还是挺快的。

至于为什么一个只有七篇文章的博客，需要折腾这么多东西……

可能搭博客确实比写博客有意思吧。

希望这次能多写几篇。
