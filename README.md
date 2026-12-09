# 问造社 Ask‑8D 测评系统

一个 Node.js 进程提供网页和档案接口。档案存入 Node.js 内置的 SQLite。运行需要 Node.js 22.11 或更新版本，无需 Docker。

## 运行

```sh
npm ci
cp .env.example .env
```

在 `.env` 里填写至少 16 个字符的 `MENTOR_PASSCODE`，再构建并启动服务。

```sh
npm run build
npm start
```

用示例配置启动后，访问 [http://127.0.0.1:4173](http://127.0.0.1:4173)。开发时可用 `npm run dev`，它会用同一套档案接口并更新前端页面。

## 上线配置

- 首次启动会创建空库。将 `ASSESSMENT_DB_PATH` 指向持久磁盘，保留整个数据库目录。可在停服后备份数据库文件，也可用 SQLite 的联机备份功能。
- 公网入口使用 HTTPS。如果反向代理和 Node 服务在同一台机器，保留监听地址 `127.0.0.1`，设置 `TRUST_PROXY=loopback` 和 `COOKIE_SECURE=1`。让代理覆盖外部传入的 `X-Forwarded-Proto` 和 `X-Forwarded-For`，写入实际协议和客户端 IP。以 Nginx 直接承接公网流量为例，用 `proxy_set_header X-Forwarded-Proto $scheme;` 和 `proxy_set_header X-Forwarded-For $remote_addr;`。共享同一公网 IP 的学员会共用请求限额。管理员通过环境变量轮换导师口令。
- 学生凭随机档案号查阅一份报告。导师验证口令后可以管理共享档案。示例报告仅用于预览。
