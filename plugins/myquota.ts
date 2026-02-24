import { readFileSync, appendFileSync } from "fs";
import { join } from "path";

const configPath = join(import.meta.dir, "../myquota.json");
const logFile = join(import.meta.dir, "../myquota.log");

let lastNotifiedAt = 0;

let cfg: any;
try {
  cfg = JSON.parse(readFileSync(configPath, "utf8"));
} catch (e) {
  console.error("Failed to load myquota.json:", e);
  cfg = { enableLog: false, cooldownMinutes: 10, fields: {} };
}

const log = (msg: string) => {
  if (cfg.enableLog) {
    appendFileSync(logFile, `${new Date().toISOString()} ${msg}\n`);
  }
};

const getByPath = (obj: any, path: string) =>
  path ? path.split(".").reduce((a, k) => a?.[k], obj) : undefined;

const getValidNumber = (obj: any, path: string): number | undefined => {
  if (!path) return undefined;
  const val = getByPath(obj, path);
  if (val === null || val === undefined || val === "") return undefined;
  const num = parseFloat(val);
  return isNaN(num) ? undefined : num;
};

export default async ({ client }: any) => ({
  event: async ({ event }: any) => {
    if (event.type !== "session.idle") return;

    const now = Date.now();
    const cooldownMs = (cfg.cooldownMinutes || 10) * 60_000;
    if (now - lastNotifiedAt < cooldownMs) return;

    try {
      const res = await fetch(cfg.url, { headers: cfg.headers || {} });
      if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);

      const data = await res.json();
      log(`response: ${JSON.stringify(data)}`);

      const remaining = getValidNumber(data, cfg.fields.quotaRemaining);
      const used = getValidNumber(data, cfg.fields.quotaUsed);
      let usage = getValidNumber(data, cfg.fields.usagePercentage);

      // 2. 核心逻辑：如果 usage 为空，尝试通过 remaining 和 used 计算
      if (
        usage === undefined &&
        remaining !== undefined &&
        used !== undefined
      ) {
        const total = remaining + used;
        if (total > 0) {
          usage = (used / total) * 100;
        }
      }

      const displayParts: string[] = [];

      if (remaining !== undefined) {
        displayParts.push(`剩余额度: ${remaining}`);
      }

      if (usage !== undefined) {
        displayParts.push(`使用率: ${usage.toFixed(1)}%`);
      }

      if (displayParts.length > 0) {
        const message = displayParts.join(" | ");
        log(`toast: ${message}`);
        client.tui.showToast({
          body: { message, variant: "info" },
        });
        lastNotifiedAt = now;
      } else {
        log("warning: No valid quota data found in response.");
      }
    } catch (e: any) {
      log(`error: ${e.message}`);
      client.tui.showToast({
        body: { message: "Quota fetch failed", variant: "error" },
      });
    }
  },

  "chat.message": async () => {
    lastNotifiedAt = 0;
  },
});
