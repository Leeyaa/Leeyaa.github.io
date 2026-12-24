# LIN

[博客](https://leeyaa.github.io/) 使用 Hexo 8 和 NexT Mist。源码分支为 `main`，迁移前的静态页面保存在标签 [legacy-site-2022-06-11](https://github.com/Leeyaa/Leeyaa.github.io/tree/legacy-site-2022-06-11) 中。

## 本地写作

1. 使用 Node.js 24，在项目目录运行 `npm ci --ignore-scripts`。
2. 在 `source/_posts/` 编写 Markdown。旧文章的日期和文件名决定了文章网址。
3. 运行 `npm start`，访问 http://127.0.0.1:4000/ 。按 Ctrl+C 停止。
4. 发布前运行 `npm run build` 和 `node checks/pages.cjs`，检查原有页面和链接。

站点设置在 `_config.yml`，主题设置在 `_config.next.yml`。图标与动画由 `scripts/local-assets.js` 从 npm 包中打包。升级依赖时检查 `package.json` 里的 domutils 和 parse5 版本覆盖是否还需要。

## 发布

检查 `git status` 和 `git diff`，只提交希望公开的改动，推送到 `main`。GitHub Actions 会构建和检查站点，再发布到 GitHub Pages。不要提交本机凭据、依赖目录或生成目录。
