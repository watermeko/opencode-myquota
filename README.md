# opencode-myquota

OpenCode 插件 —— 在会话空闲时自动查询 API 配额并以 Toast 通知显示。

## 效果展示

![133f1331-56f2-4c6e-8e8d-74b277129ad3](./pic/result.png)

## 安装

将插件文件下载到你的 OpenCode 插件目录：

```bash
curl -fsSL https://raw.githubusercontent.com/watermeko/opencode-myquota/main/plugins/myquota.ts \
  -o ~/.config/opencode/plugins/myquota.ts
```

## 示例配置

以下是适用于Foxcode中转站的示例配置。`Bearer xxxx`可通过开发者控制台查看。

```json
{
  "url": "https://foxcode.rjj.cc/api/user/dashboard",
  "headers": {
    "authorization": "Bearer xxxx"
  },
  "fields": {
    "quotaRemaining": "data.quota.quotaRemaining",
    "quotaUsed": "",
    "usagePercentage": "data.quota.usagePercentage"
  },
  "cooldownMinutes": 0,
  "enableLog": false
}
```

以下是适用于任何基于NewAPI的中转站的示例配置。`authorization`可在个人设置-安全设置-系统访问令牌获取。`New-Api-User`是用户ID。

```json
{
  "url": "https://privnode.com/api/user/self",
  "headers": {
    "authorization": "G8fh7Fd9X4p6KoGn/NoD8yzc3AXBLg==",
    "New-Api-User": 2112
  },
  "fields": {
    "quotaRemaining": "data.quota",
    "quotaUsed": "data.used_quota",
    "usagePercentage": ""
  },
  "cooldownMinutes": 0,
  "enableLog": true
}
```

