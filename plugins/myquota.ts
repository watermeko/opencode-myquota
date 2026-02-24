import { readFileSync, appendFileSync } from "fs";
import { join } from "path";

const logFile = join(import.meta.dir, "../myquota.log");

let lastNotifiedAt = 0;

const cfg = JSON.parse(
  readFileSync(join(import.meta.dir, "../myquota.json"), "utf8"),
);

const log = (msg: string) => {
  if (cfg.enableLog) {
    appendFileSync(logFile, `${new Date().toISOString()} ${msg}\n`);
  }
};

const getByPath = (obj: any, path: string) =>
  path.split(".").reduce((a, k) => a?.[k], obj);

export default async ({ client }: any) => ({
  event: async ({ event }: any) => {
    if (event.type !== "session.idle") return;
    if (Date.now() - lastNotifiedAt < cfg.cooldownMinutes * 60_000) return;
    try {
      const res = await fetch(cfg.url, { headers: cfg.headers });
      const data = await res.json();
      log(`response: ${JSON.stringify(data)}`);

      const stats: Record<string, any> = {};
      for (const [key, path] of Object.entries(cfg.fields)) {
        stats[key] = getByPath(data, path as string);
      }

      const parts = `剩余额度: ${stats.quotaRemaining} | 使用率: ${stats.usagePercentage.toFixed(1)}%`;

      log(`toast: ${parts}`);
      client.tui.showToast({ body: { message: parts, variant: "info" } });
      lastNotifiedAt = Date.now();
    } catch (e) {
      log(`error: ${e}`);
      client.tui.showToast({
        body: { message: "quota fetch failed", variant: "error" },
      });
    }
  },
  "chat.message": async () => {
    lastNotifiedAt = 0;
  },
});
