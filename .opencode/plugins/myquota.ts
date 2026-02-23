import { readFileSync } from "fs"
import { join } from "path"

// 模块级冷却状态
let lastNotifiedAt = 0

const cfg = JSON.parse(readFileSync(join(import.meta.dir, "../myquota.json"), "utf8"))

const getByPath = (obj: any, path: string) =>
  path.split(".").reduce((a, k) => a?.[k], obj)

export default async ({ client }: any) => ({
  event: async ({ event }: any) => {
    if (event.type !== "session.idle") return
    if (Date.now() - lastNotifiedAt < cfg.cooldownMinutes * 60_000) return
    try {
      const res = await fetch(cfg.url, { headers: cfg.headers })
      const data = await res.json()
      const parts = Object.entries(cfg.fields)
        .map(([k, v]) => `${k}: ${getByPath(data, v as string)}`)
        .join(" | ")
      client.tui.showToast({ body: { message: parts, variant: "info" } })
      lastNotifiedAt = Date.now()
    } catch {
      client.tui.showToast({ body: { message: "quota fetch failed", variant: "error" } })
    }
  },
  "chat.message": async () => {
    lastNotifiedAt = 0
  },
})
