# 行履清记（hshoe.cn）

极轻量的纯前端静态个人网站，适用于个人域名备案展示。无后台、无数据库、无第三方 CDN 或字体依赖，静态资源总体积约 46 KB，非常适合运行在 **Alpine Linux + 512 MB 内存 / 1 GB 硬盘** 的低配 VPS 上。

## 页面内容

- **随笔札记**：5 篇原创日常随笔（支持按分类筛选与弹窗阅读）
- **生活参考**：步行步数速查表、鞋履与织物养护备忘、书桌阅读清单
- **常用小算**（纯浏览器本地计算，不上传/存储数据）：
  - 配速与步数计算器
  - 常用单位换算（长度、距离、温度）
  - 阅读进度估算
  - 专注倒计时器
- **关于本页**：明确标注个人非商业静态页面性质，无登录、注册、评论、交易或广告功能

## 目录结构

```text
.
├── index.html     # 页面结构
├── styles.css     # 响应式样式（自动适配浅色/深色模式）
├── app.js         # 原生 JS 交互逻辑
├── favicon.svg    # 简洁矢量图标
├── .gitignore
└── README.md
```

## 本地预览

直接用浏览器打开 `index.html`，或在项目目录下运行：

```sh
python3 -m http.server 8080
```

## Alpine Linux 部署与运维手册

低配 VPS 推荐使用 `nginx`（`worker_processes 1`，内存占用仅数 MB）+ `acme.sh`（DNS-01 证书）托管，完整的自动化部署、证书签发、日常零停机同步、上线清单与避坑说明见：[DEPLOY.md](./DEPLOY.md)。

快速预览示例：

```sh
# 以 nginx 为例（Alpine）
sudo apk add nginx
sudo mkdir -p /var/www/hshoe
# 将本仓库的 index.html、styles.css、app.js、favicon.svg 复制到 /var/www/hshoe/
```

## 备案通过后更新页脚

页脚已同时预留 **ICP 备案号** 和 **公安联网备案号** 两个位置（直接写在静态 HTML 中，便于审核系统抓取）。拿到真实编号后，编辑 `index.html` 的 `<footer class="site-footer">` 区域即可：

1. **ICP 备案号**（替换链接文字）：
   ```html
   <a class="beian-link" href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">粤ICP备XXXXXXXX号-1</a>
   ```

2. **公安联网备案号**（替换 `code=` 后的数字编号及链接文字；若从公安联网备案平台下载了图标 `beian.png`，放到本站根目录并取消 `<img>` 注释）：
   ```html
   <a class="beian-link beian-police" href="https://beian.mps.gov.cn/#/query/webSearch?code=44030002000000" target="_blank" rel="noopener noreferrer">
     <img src="./beian.png" alt="公安备案图标" width="14" height="14" />
     粤公网安备 44030002000000号
   </a>
   ```
