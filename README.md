# Notion Token 服务 — notion.lvm.me

还在为给别人的 Notion 库提供授权而头大吗？不能为别人建的 Notion 工作区安装 Integration，导致无法拿到 access token？

这是一个部署在 Cloudflare 的小服务，默认提供一个无痛的 Notion access token 获取工具：

- 平台默认提供了一个 OAuth Client，如果你相信我们的话（毕竟代码都开源了），可以直接用我们的服务获取 token。
- 如果你想自己部署，可以在页面上直接填写自己的 OAuth Client ID 和 Client Secret，我们会用你的信息帮你获取 token。

主要实现参考文件

- `app/api/oauth/token/route.ts`
- `app/callback/page.tsx`

服务已在 Cloudflare 部署：https://notion.lvm.me（源码在本仓库，可自由查看与复用）。
