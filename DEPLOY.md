# 行履清记（`icp-site`）自动化部署与运维手册（AI 执行版）

本手册面向 AI Agent 与个人站长自动化执行设计，基于 **Alpine Linux `v3.23`（OpenRC / `nginx 1.28` / `acme.sh`）极小内存与 1 GB 磁盘 VPS 实战** 整理，适用于与其他轻量服务（如 EasyTier、AdGuard Home）同机部署本静态备案展示站。

> **安全说明**：文档中所有 IP、域名、API Token 与私钥路径均使用占位符；实操时严禁将真实 Cloudflare API Token 或私钥写入本仓库或公共文档。

---

## 0. 通用红线与资源基线

### 0.1 安全与稳定性红线
1. **未备案完成前不绑解析**：若服务器位于中国大陆且域名尚未完成 ICP 备案，**不要提前将 `A`/`AAAA` 解析指向目标机 IP**；但可先通过 DNS-01 签发证书、完成本机配置并用 `curl --resolve` 验收。
2. **保护已有 DNS 验证记录**：调用 Cloudflare DNS-01 签发前，必须先只读检查是否已存在 `CNAME _acme-challenge.<ROOT_DOMAIN>`（如阿里云 ESA/CDN DCV 记录）。若存在，**严禁覆盖或申请 `<ROOT_DOMAIN>` / `*.<ROOT_DOMAIN>`**，改用具体子域（见第 3 节模板 B）。
3. **裸 IP 防扫描**：`nginx` 必须配置 `default_server`（`80` 返回 `444`，`443` 开启 `ssl_reject_handshake on`），防止扫描器直接通过 IP 访问站点。
4. **保护同机共存服务**：部署或更新时严禁修改非本站进程（如 `easytier`、`adguardhome`）及其监听与防火墙规则。
5. **小盘防爆与最小权限**：`nginx` 建议关闭全局 `access_log`（或接入轮转）；证书私钥 `/etc/ssl/<site>/privkey.pem` 与 `/root/.acme.sh/account.conf` 权限必须为 `600`（`root:root`）。

### 0.2 资源基线（实测）
| 组件 | 磁盘占用 | 内存占用 (RSS) | 说明 |
|---|---|---|---|
| `icp-site` 静态文件 | `~51 KB`（4 个文件） | `0`（由 `nginx` 托管） | `index.html`、`styles.css`、`app.js`、`favicon.svg` |
| `nginx`（`worker_processes 1`） | `~3 MB` | `~4–8 MB` | 支持双栈 IPv4/IPv6 与 HTTP/2 |
| `acme.sh`（cron 自动续签） | `~2 MB` | `0` 常驻 | 纯 Shell 脚本，依赖系统 `crond` |

---

## 一、部署前参数确认

执行前确认以下信息（严禁凭空编造）：
- 目标主机：`<PUBLIC_IPV4>`、`<PUBLIC_IPV6>`（若支持双栈）、`<USER>`、`<SSH_KEY>`
- 站点域名：`<SITE_DOMAIN>`（如 `beian.hshoe.cn`）与根域 `<ROOT_DOMAIN>`
- 证书模式：Cloudflare API Token（**最小权限**：仅 `<ROOT_DOMAIN>` 的 `Zone → DNS → Edit`）
- 是否已有其他服务占用 `80`/`443`（如已有 `nginx`，仅需新增虚拟主机配置并 `reload`）
- 域名是否已完成备案（决定是否立即添加 Cloudflare `A`/`AAAA` 解析与放行安全组）

---

## 二、安装依赖与部署站点文件

### 1. 目标机只读体检与安装依赖（Alpine Linux）
```bash
ssh -i <SSH_KEY> -o BatchMode=yes <USER>@<PUBLIC_IPV4> '
uname -a && free -h && df -Th /
sysctl net.ipv6.bindv6only
sudo netstat -tulnp
sudo apk add --no-cache nginx openssl curl socat
sudo rc-update add crond default
sudo rc-service crond status >/dev/null 2>&1 || sudo rc-service crond start
nginx -v
'
```
> 若 `nginx` 已安装且与其他站点共用，跳过重复安装，仅需确认 `80`/`443` 由 `nginx` 托管。

### 2. 控制端拉取并流式部署（规避大陆 VPS 直连 GitHub 超时/RST）
```bash
# 在本地/控制端克隆仓库
gh repo clone eltsen00/icp-site icp-site-repo
cd icp-site-repo

# 仅同步纯静态运行文件到 /var/www/hshoe（不上传 .git / README.md / DEPLOY.md）
tar -czf - index.html styles.css app.js favicon.svg \
| ssh -i <SSH_KEY> -o BatchMode=yes <USER>@<PUBLIC_IPV4> \
  'sudo mkdir -p /var/www/hshoe && sudo tar -C /var/www/hshoe -xzf - && sudo chown -R root:nginx /var/www/hshoe && sudo chmod 755 /var/www/hshoe && sudo chmod 644 /var/www/hshoe/*'
```

---

## 三、签发与自动续签 TLS 证书（`acme.sh` + Cloudflare DNS-01）

### 1. 离线流式安装 `acme.sh`
```bash
gh api repos/acmesh-official/acme.sh/tarball/master > acme.sh.tar.gz
ssh -i <SSH_KEY> -o BatchMode=yes <USER>@<PUBLIC_IPV4> \
  'sudo sh -c "rm -rf /tmp/acme-src && mkdir -p /tmp/acme-src && tar -C /tmp/acme-src --strip-components=1 -xzf -"' < acme.sh.tar.gz
rm -f acme.sh.tar.gz

ssh -i <SSH_KEY> -o BatchMode=yes <USER>@<PUBLIC_IPV4> \
  'sudo sh -c "cd /tmp/acme-src && ./acme.sh --install -m admin@<ROOT_DOMAIN> && cd /root && rm -rf /tmp/acme-src && /root/.acme.sh/acme.sh --set-default-ca --server letsencrypt"'
```

### 2. 签发多 SAN 通配符 ECC 证书（二选一）
> 新版 `acme.sh` 默认拒绝 `ec-256`，请统一使用 **`--keylength ec-384`**。  
> 签发前先在 Cloudflare 检查是否存在 `CNAME _acme-challenge.<ROOT_DOMAIN>`。

#### 模板 A：标准通配符（`_acme-challenge.<ROOT_DOMAIN>` 无冲突 `CNAME` 时推荐）
覆盖所有一级子域（含 `beian.<ROOT_DOMAIN>`、`www.<ROOT_DOMAIN>` 等）；若同机还有 `dns.<ROOT_DOMAIN>` 的 DoT/DoQ ClientID 子域，可一并加 `-d '*.dns.<ROOT_DOMAIN>'`；如需覆盖裸根域，再加 `-d <ROOT_DOMAIN>`。
```bash
export CF_Token="<SCOPED_CF_API_TOKEN>"
/root/.acme.sh/acme.sh --issue --dns dns_cf --keylength ec-384 \
  -d '*.<ROOT_DOMAIN>' \
  --dnssleep 20

mkdir -p /etc/ssl/hshoe && chmod 700 /etc/ssl/hshoe
/root/.acme.sh/acme.sh --install-cert -d '*.<ROOT_DOMAIN>' --ecc \
  --fullchain-file /etc/ssl/hshoe/fullchain.pem \
  --key-file /etc/ssl/hshoe/privkey.pem \
  --reloadcmd 'rc-service nginx status >/dev/null 2>&1 && rc-service nginx reload || true'
chmod 644 /etc/ssl/hshoe/fullchain.pem
chmod 600 /etc/ssl/hshoe/privkey.pem
chmod 600 /root/.acme.sh/account.conf
```

#### 模板 B：冲突回避（已存在 `CNAME _acme-challenge.<ROOT_DOMAIN>`，如阿里云 ESA DCV）
不触碰根域 `_acme-challenge.<ROOT_DOMAIN>`，改为显式列出需要的子域（可按需加上 `www.<ROOT_DOMAIN>`、`dns.<ROOT_DOMAIN>` 等）：
```bash
export CF_Token="<SCOPED_CF_API_TOKEN>"
/root/.acme.sh/acme.sh --issue --dns dns_cf --keylength ec-384 \
  -d <SITE_DOMAIN> \
  --dnssleep 20

mkdir -p /etc/ssl/hshoe && chmod 700 /etc/ssl/hshoe
/root/.acme.sh/acme.sh --install-cert -d <SITE_DOMAIN> --ecc \
  --fullchain-file /etc/ssl/hshoe/fullchain.pem \
  --key-file /etc/ssl/hshoe/privkey.pem \
  --reloadcmd 'rc-service nginx status >/dev/null 2>&1 && rc-service nginx reload || true'
chmod 644 /etc/ssl/hshoe/fullchain.pem
chmod 600 /etc/ssl/hshoe/privkey.pem
chmod 600 /root/.acme.sh/account.conf
```

> 若中途更换过 `CF_Token`，务必删除 `/root/.acme.sh/account.conf` 中的旧 `SAVED_CF_Token` 并清理残留的 `_acme-challenge.*` TXT 记录。

---

## 四、`nginx` 低内存双栈配置

### 1. 主配置 `/etc/nginx/nginx.conf`（独立部署时参考；若已与他站共用请按需合并）
```nginx
user nginx;
worker_processes 1;
pcre_jit on;
error_log /var/log/nginx/error.log warn;

include /etc/nginx/modules/*.conf;
include /etc/nginx/conf.d/*.conf;

events {
    worker_connections 512;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    server_tokens off;
    client_max_body_size 1m;
    sendfile on;
    tcp_nopush on;
    keepalive_timeout 65;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:2m;
    ssl_session_timeout 1h;
    ssl_session_tickets off;

    gzip on;
    gzip_vary on;
    gzip_min_length 512;
    gzip_types text/plain text/css application/javascript image/svg+xml application/json;

    access_log off;

    include /etc/nginx/http.d/*.conf;
}
```

### 2. 默认拒绝裸 IP：`/etc/nginx/http.d/00-default.conf`（先删除自带 `default.conf`）
```nginx
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name _;
    return 444;
}

server {
    listen 443 ssl default_server;
    listen [::]:443 ssl default_server;
    server_name _;
    ssl_reject_handshake on;
}
```

### 3. 站点配置：`/etc/nginx/http.d/10-beian.conf`
```nginx
server {
    listen 80;
    listen [::]:80;
    server_name <SITE_DOMAIN>;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;
    server_name <SITE_DOMAIN>;

    ssl_certificate     /etc/ssl/hshoe/fullchain.pem;
    ssl_certificate_key /etc/ssl/hshoe/privkey.pem;

    root /var/www/hshoe;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    # 面向低流量个人备案站，默认长缓存以最大化节省带宽与 CPU；
    # 若未来高频更新无 hash 的 JS/CSS，可改用 expires 1h + must-revalidate 或加 ?v= 版本参数
    location ~* \.(css|js|svg|png|ico)$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }
}
```
校验并启动（或重载）：
```bash
sudo nginx -t
sudo rc-update add nginx default
sudo rc-service nginx status >/dev/null 2>&1 && sudo rc-service nginx reload || sudo rc-service nginx start
```

---

## 五、日常零停机更新同步（GitHub → VPS）

仓库修复 Bug 或更新内容后，无需重启 `nginx`，直接覆盖静态文件并校验 SHA256：

```bash
# 在本地已克隆的仓库目录执行
git pull --ff-only

# 校验本地哈希
shasum -a 256 index.html styles.css app.js favicon.svg

# 流式同步到 VPS（若后续新增了 beian.png，一并加入 tar 列表）
tar -czf - index.html styles.css app.js favicon.svg \
| ssh -i <SSH_KEY> -o BatchMode=yes <USER>@<PUBLIC_IPV4> \
  'sudo tar -C /var/www/hshoe -xzf - && sudo chown root:nginx /var/www/hshoe/* && sudo chmod 644 /var/www/hshoe/* && sha256sum /var/www/hshoe/*'
```

> 本配置为省资源默认开启 `expires 7d; add_header Cache-Control "public, immutable";`。若某次修复 JS/CSS Bug 后希望老访客立刻生效，可按需在 `index.html` 中给 `app.js` / `styles.css` 加 `?v=YYYYMMDD` 参数或强刷浏览器。

---

## 六、验收检查清单

备案前可在目标机通过 `--resolve` 本地验证（不依赖公网 DNS 解析）：
```bash
# 1. 双栈 HTTPS 200 & HTTP/2
curl -sS -o /dev/null -w "v4_https=%{http_code} ver=%{http_version}\n" --resolve <SITE_DOMAIN>:443:127.0.0.1 https://<SITE_DOMAIN>/
curl -sS -o /dev/null -w "v6_https=%{http_code} ver=%{http_version}\n" --resolve <SITE_DOMAIN>:443:[::1] https://<SITE_DOMAIN>/

# 2. HTTP 301 跳转 HTTPS
curl -sS -o /dev/null -w "v4_http=%{http_code}\n" --resolve <SITE_DOMAIN>:80:127.0.0.1 http://<SITE_DOMAIN>/

# 3. 裸 IP 访问被拒绝
curl -sS --max-time 3 -o /dev/null http://127.0.0.1/ 2>&1 || echo "bare_ip_http=dropped(ok)"
curl -sS --max-time 3 -o /dev/null -k https://127.0.0.1/ 2>&1 || echo "bare_ip_https=rejected(ok)"

# 4. 关键更新内容核对（如 03f46e6 修复的 tabpanel 与计时器）
curl -sS --resolve <SITE_DOMAIN>:443:127.0.0.1 https://<SITE_DOMAIN>/ | grep -E "notes-tab-all|role=\"tabpanel\""
curl -sS --resolve <SITE_DOMAIN>:443:127.0.0.1 https://<SITE_DOMAIN>/app.js | grep -E "selectFilter|timerEndsAt"

# 5. 共存服务状态与资源
sudo netstat -tulnp
free -h && df -Th /
```

---

## 七、备案通过后上线步骤

1. **Cloudflare DNS 解析（必须关闭小黄云，仅 DNS / 灰云）**：
   - `A` `<SITE_DOMAIN>` → `<PUBLIC_IPV4>`
   - `AAAA` `<SITE_DOMAIN>` → `<PUBLIC_IPV6>`（若 VPS 具备静态公网 IPv6）
2. **云安全组入方向规则**：对 `0.0.0.0/0` 与 `::/0` 放行 `80/tcp` 与 `443/tcp`。
3. **更新页脚备案号**：编辑仓库 `index.html` 的 `<footer class="site-footer">` 填入真实 **ICP 备案号** 与 **公安联网备案号**（如有 `beian.png` 图标一并提交并加入同步列表），按第 5 节流程推送上线。
4. **公网复测**：直接浏览器访问 `https://<SITE_DOMAIN>/`，确认页脚备案号正确链接至 `beian.miit.gov.cn` 与 `beian.mps.gov.cn`，且分类筛选键盘切换与后台倒计时均正常。

---

## 八、避坑速查表

1. **`immutable` 长缓存取舍**：为省流量/CPU 默认对静态资源使用 `expires 7d; immutable`。因文件名不带哈希，若极少场景下需要老访客立即拉取新版 JS/CSS，可在 `index.html` 加 `?v=` 版本号或临时改用 `expires 1h; must-revalidate`。
2. **Cloudflare `_acme-challenge` CNAME 冲突**：根域如已绑定阿里云 ESA 的 `CNAME _acme-challenge.<ROOT_DOMAIN>`，切勿直接签发 `*.<ROOT_DOMAIN>`，应先确认或改用第 3 节模板 B。
3. **大陆 VPS 拉取 GitHub 慢或被 RST**：建议在控制端用 `gh` 拉取后通过 SSH `tar` 管道同步，不依赖 VPS 直接 `git clone`。
4. **Alpine 默认未启用 `crond`**：部署 `acme.sh` 后务必执行 `rc-update add crond default && rc-service crond start`，否则证书不会自动续签。
5. **目录权限**：同步文件后保持 `/var/www/hshoe` 为 `755`、文件为 `644`、`root:nginx`，避免 `nginx` worker 报 `403 Forbidden`。
