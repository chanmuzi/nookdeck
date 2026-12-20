import { describe, expect, test } from "bun:test";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { codexPath, codexRateLimitsRpc, parseCodexRateLimits, readCodexLiveRateLimits } from "../src/ai/codex-rpc";
import { fetchCodexQuota } from "../src/ai/codex";

const NOW = Date.parse("2026-12-20T12:00:00Z");
const RESET = Math.floor(NOW / 1000) + 6 * 86400;
const tmp = (p = "pd-codex-rpc-") => mkdtempSync(join(tmpdir(), p));

// the shape codex-cli 0.177 / 0.179 returns (account details left out)
const snapshot = (used: number) => ({ limitId: "codex", limitName: null, primary: { usedPercent: used, windowDurationMins: 10080, resetsAt: RESET }, secondary: null, planType: "prolite" });
const result = (used: number) => ({ ordinaryUsageAllowed: true, rateLimits: snapshot(used), rateLimitsByLimitId: { codex: snapshot(used) } });

describe("parseCodexRateLimits", () => {
  test("the codex bucket: windows in ms, plan kept, read time as the event time", () => {
    expect(parseCodexRateLimits(result(34), NOW)).toEqual({ at: NOW, plan: "prolite", windows: [{ id: "primary", usedPercent: 34, windowMinutes: 10080, resetsAt: RESET * 1000 }] });
  });

  test("prefers rateLimitsByLimitId.codex over rateLimits, falls back to rateLimits", () => {
    expect(parseCodexRateLimits({ rateLimits: snapshot(5), rateLimitsByLimitId: { codex: snapshot(60) } }, NOW)?.windows[0]?.usedPercent).toBe(60);
    expect(parseCodexRateLimits({ rateLimits: snapshot(5), rateLimitsByLimitId: null }, NOW)?.windows[0]?.usedPercent).toBe(5);
  });

  test("both windows when both are reported; optional fields may be missing", () => {
    const r = parseCodexRateLimits({ rateLimits: { primary: { usedPercent: 12, windowDurationMins: 300 }, secondary: { usedPercent: 40 } } }, NOW);
    expect(r?.windows).toEqual([{ id: "primary", usedPercent: 12, windowMinutes: 300 }, { id: "secondary", usedPercent: 40 }]);
    expect(r?.plan).toBeUndefined();
  });

  test("nothing usable gives null", () => {
    for (const r of [null, undefined, {}, { rateLimits: null }, { rateLimits: { primary: null } }, { rateLimits: { primary: { usedPercent: "34" } } }]) expect(parseCodexRateLimits(r, NOW)).toBeNull();
  });
});

describe("fetchCodexQuota", () => {
  const filesHome = (used: number) => {
    const dir = tmp();
    const day = join(dir, "sessions", "2026", "12", "15");
    mkdirSync(day, { recursive: true });
    writeFileSync(join(day, "rollout-a.jsonl"), JSON.stringify({ timestamp: "2026-12-15T13:20:00Z", payload: { rate_limits: { primary: { used_percent: used, window_minutes: 10080, resets_at: RESET }, plan_type: "prolite" } } }) + "\n");
    return dir;
  };

  test("the live value wins over an older session-file record", async () => {
    const q = await fetchCodexQuota(filesHome(19), NOW, async () => parseCodexRateLimits(result(34), NOW));
    expect(q.windows).toEqual([{ id: "primary", label: "7 days", usedPercent: 34, resetsAt: RESET * 1000, windowMinutes: 10080 }]);
    expect(q.plan).toBe("Prolite");
    expect(q.error).toBeUndefined();
  });

  test("no live value (or a failing reader): the session files, as before", async () => {
    expect((await fetchCodexQuota(filesHome(19), NOW, async () => null)).windows[0]?.usedPercent).toBe(19);
    expect((await fetchCodexQuota(filesHome(19), NOW, async () => { throw new Error("boom"); })).windows[0]?.usedPercent).toBe(19);
    expect((await fetchCodexQuota(tmp(), NOW, async () => null)).error).toContain("No Codex quota data");
  });
});

test("codexPath: NOOKDECK_CODEX is authoritative, a missing file means no CLI", () => {
  const prev = process.env.NOOKDECK_CODEX;
  try {
    const d = tmp();
    process.env.NOOKDECK_CODEX = join(d, "codex");
    expect(codexPath()).toBeNull();
    writeFileSync(join(d, "codex"), "");
    expect(codexPath()).toBe(join(d, "codex"));
  } finally {
    process.env.NOOKDECK_CODEX = prev;
  }
});

// The fake CLI is a bash script, which Windows cannot run; parsing and the fallback are covered on every OS above.
describe.skipIf(process.platform === "win32")("Codex usage through `codex app-server` (fake CLI)", () => {
  // a fake codex: newline-delimited JSON-RPC on stdin/stdout; MODE picks the behaviour; every start and request is logged
  const fake = (mode: string) => {
    const d = tmp();
    const f = join(d, "codex");
    writeFileSync(join(d, "result.json"), JSON.stringify(result(34)));
    writeFileSync(f, `#!/bin/bash
echo "$$ $* CODEX_HOME=$CODEX_HOME" >> "${d}/starts.log"
[ "$1" = "app-server" ] || exit 2
MODE=${mode}
while IFS= read -r line; do
  echo "$line" >> "${d}/requests.log"
  id=$(printf '%s' "$line" | sed -n 's/.*"id":\\([0-9]*\\).*/\\1/p')
  case "$line" in
    *'"initialize"'*) echo '{"jsonrpc":"2.0","method":"remoteControl/status/changed","params":{}}'; echo '{"jsonrpc":"2.0","id":'$id',"result":{"userAgent":"fake"}}' ;;
    *'"account/rateLimits/read"'*)
      case $MODE in
        ok) echo '{"jsonrpc":"2.0","method":"skills/changed","params":{}}'; echo '{"jsonrpc":"2.0","id":'$id',"result":'"$(cat "${d}/result.json")"'}' ;;
        nomethod) echo '{"jsonrpc":"2.0","id":'$id',"error":{"code":-32601,"message":"Method not found"}}' ;;
        hang) sleep 60 ;;
        garbage) echo 'not json'; echo '{"jsonrpc":"2.0","id":'$id',"result":' ;;
      esac ;;
  esac
done
`);
    chmodSync(f, 0o755);
    return { f, d };
  };
  const signedIn = () => { const h = tmp("pd-codex-home-"); writeFileSync(join(h, "auth.json"), "{}"); return h; };
  const starts = (d: string) => (existsSync(join(d, "starts.log")) ? readFileSync(join(d, "starts.log"), "utf8").trim().split("\n") : []);
  const alive = (pid: number) => { try { process.kill(pid, 0); return true; } catch { return false; } };

  test("initialize, then initialized, then account/rateLimits/read, under the given CODEX_HOME; the child is gone after", async () => {
    const { f, d } = fake("ok");
    const home = signedIn();
    const ev = await readCodexLiveRateLimits(home, NOW, f);
    expect(ev?.windows[0]?.usedPercent).toBe(34);
    const reqs = readFileSync(join(d, "requests.log"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
    expect(reqs.map((r) => r.method)).toEqual(["initialize", "initialized", "account/rateLimits/read"]);
    expect(reqs[0].params.clientInfo).toMatchObject({ name: "nookdeck" });
    const s = starts(d);
    expect(s.length).toBe(1);
    expect(s[0]).toContain(`app-server CODEX_HOME=${home}`);
    await Bun.sleep(200);
    expect(alive(Number(s[0]!.split(" ")[0]))).toBe(false);
  });

  test("a home that was never signed in (no auth.json) does not start the CLI", async () => {
    const { f, d } = fake("ok");
    expect(await readCodexLiveRateLimits(tmp("pd-codex-home-"), NOW, f)).toBeNull();
    expect(await readCodexLiveRateLimits(join(tmp(), "missing"), NOW, f)).toBeNull();
    expect(starts(d)).toEqual([]);
  });

  test("an old CLI without the method, garbage and a hang give null (the caller falls back), never a throw", async () => {
    for (const mode of ["nomethod", "garbage", "hang"]) {
      const { f, d } = fake(mode);
      expect(await readCodexLiveRateLimits(signedIn(), NOW, f, 1_000)).toBeNull();
      await Bun.sleep(200);
      for (const l of starts(d)) expect(alive(Number(l.split(" ")[0]))).toBe(false);
    }
  });

  test("the RPC error carries the JSON-RPC code", async () => {
    const { f } = fake("nomethod");
    await expect(codexRateLimitsRpc(f, signedIn(), 2_000)).rejects.toMatchObject({ code: -32601 });
  });
});
