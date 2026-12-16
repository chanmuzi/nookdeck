import { describe, expect, test, beforeAll } from "bun:test";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const home = mkdtempSync(join(tmpdir(), "pd-pair-"));
process.env.NOOKDECK_HOME = home;

const { Pairing, hashToken, MAX_FAILURES, PAIR_IP_LOCKOUT_THRESHOLD, PAIR_BASE_BACKOFF_MS, PAIR_GLOBAL_LOCKOUT_MS } = await import("../src/pairing");
// bun runs all test files in one process: config.ts fixes HOME at its first import, whoever that is
const { HOME: configHome } = await import("../src/config");

describe("pairing", () => {
  test("good pin returns token and stores only sha256", async () => {
    const p = new Pairing(undefined, "123456");
    const r = await p.pair("123456", "My phone");
    expect(r).not.toBeNull();
    expect(r!.token).toMatch(/^[0-9a-f]{64}$/);
    const stored = readFileSync(join(configHome, "devices.json"), "utf8");
    expect(stored).not.toContain(r!.token);
    expect(stored).toContain(hashToken(r!.token));
    const dev = await p.findDevice(r!.token);
    expect(dev?.id).toBe(r!.deviceId);
    expect(dev?.name).toBe("My phone");
  });

  test("bad pin and bad token are rejected", async () => {
    const p = new Pairing(undefined, "123456");
    expect(await p.pair("000000", "x")).toBeNull();
    expect(await p.pair(123456 as any, "x")).toBeNull();
    expect(await p.findDevice("nope")).toBeUndefined();
    expect(await p.findDevice(null)).toBeUndefined();
  });

  test("pin regenerates after max failures and applies global cooldown", async () => {
    const seen: string[] = [];
    const p = new Pairing((pin) => seen.push(pin), "123456");
    const t0 = 1_700_000_000_000;
    for (let i = 0; i < MAX_FAILURES; i++) {
      await p.pairWithLimit("bad", "x", `192.168.1.${i + 10}`, t0);
    }
    expect(seen.length).toBe(1);
    expect(p.pin).toMatch(/^\d{6}$/);
    expect(p.failures).toBe(0);

    // Even a fresh IP is globally rate-limited during the cooldown
    const blocked = await p.pairWithLimit(p.pin, "x", "192.168.1.99", t0 + 1000);
    expect(blocked).toEqual({
      ok: false,
      reason: "rate_limited",
      retryAfterMs: PAIR_GLOBAL_LOCKOUT_MS - 1000,
    });

    // Succeeds once the global cooldown expires
    const afterCooldown = await p.pairWithLimit(p.pin, "x", "192.168.1.99", t0 + PAIR_GLOBAL_LOCKOUT_MS);
    expect(afterCooldown.ok).toBe(true);
  });

  test("applies per-IP exponential backoff after repeated wrong pins", async () => {
    const p = new Pairing(undefined, "123456");
    const t0 = 1_700_000_000_000;
    for (let i = 0; i < PAIR_IP_LOCKOUT_THRESHOLD; i++) {
      const res = await p.pairWithLimit("000000", "x", "10.0.0.5", t0 + i);
      expect(res).toEqual({ ok: false, reason: "invalid_pin" });
    }

    // Locked out even for the valid PIN during the backoff window (5th failure was at t0 + 4 -> blocked until t0 + 1004)
    const locked = await p.pairWithLimit("123456", "x", "10.0.0.5", t0 + PAIR_IP_LOCKOUT_THRESHOLD);
    expect(locked.ok).toBe(false);
    if (!locked.ok) {
      expect(locked.reason).toBe("rate_limited");
      if (locked.reason === "rate_limited") {
        expect(locked.retryAfterMs).toBe(PAIR_BASE_BACKOFF_MS - 1);
      }
    }

    // After the 1s backoff expires, another wrong PIN doubles the backoff to 2s
    const sixthAt = t0 + PAIR_IP_LOCKOUT_THRESHOLD - 1 + PAIR_BASE_BACKOFF_MS;
    expect(await p.pairWithLimit("000000", "x", "10.0.0.5", sixthAt)).toEqual({ ok: false, reason: "invalid_pin" });
    expect(await p.pairWithLimit("123456", "x", "10.0.0.5", sixthAt)).toEqual({
      ok: false,
      reason: "rate_limited",
      retryAfterMs: PAIR_BASE_BACKOFF_MS * 2,
    });

    // Another IP is unaffected until global threshold is hit
    const otherIp = await p.pairWithLimit("123456", "Other", "10.0.0.6", t0 + PAIR_IP_LOCKOUT_THRESHOLD);
    expect(otherIp.ok).toBe(true);

    // Manual regenerate clears rate-limit state
    const p2 = new Pairing(undefined, "654321");
    for (let i = 0; i < PAIR_IP_LOCKOUT_THRESHOLD; i++) {
      await p2.pairWithLimit("000000", "x", "10.0.0.5", t0);
    }
    const nextPin = p2.regenerate();
    const afterRegen = await p2.pairWithLimit(nextPin, "x", "10.0.0.5", t0 + 1);
    expect(afterRegen.ok).toBe(true);
  });

  test("POST /api/pair returns 429 with Retry-After header after repeated wrong PINs", async () => {
    const { startServer } = await import("../src/server");
    const srv = await startServer({
      port: 0,
      pin: "654321",
      deps: {
        runAction: async () => {},
        startStats: () => () => {},
        setVolume: async () => {},
        readVolume: async () => null,
        readMedia: async () => null,
        fetchArtwork: async () => undefined,
        topProcesses: async () => [],
      },
      aiSources: {
        claude: async () => ({ id: "claude", name: "claude", windows: [], updatedAt: 1 }),
        codex: async () => ({ id: "codex", name: "codex", windows: [], updatedAt: 1 }),
        antigravity: async () => ({ id: "antigravity", name: "antigravity", windows: [], updatedAt: 1 }),
        sessions: async () => [],
      },
      hookSecret: "pair-limit-test",
    });
    try {
      const base = `http://127.0.0.1:${srv.port}`;
      for (let i = 0; i < PAIR_IP_LOCKOUT_THRESHOLD; i++) {
        const r = await fetch(`${base}/api/pair`, { method: "POST", body: JSON.stringify({ pin: "000000" }) });
        expect(r.status).toBe(401);
      }
      const limited = await fetch(`${base}/api/pair`, { method: "POST", body: JSON.stringify({ pin: "654321" }) });
      expect(limited.status).toBe(429);
      expect(Number(limited.headers.get("retry-after"))).toBeGreaterThanOrEqual(1);
      const body = (await limited.json()) as { error: string; retryAfter: number };
      expect(body.error).toContain("too many");
      expect(body.retryAfter).toBeGreaterThanOrEqual(1);

      // Regenerating PIN clears lockout immediately
      const regen = await fetch(`${base}/api/pairing/regenerate`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-nookdeck": "1" },
        body: "{}",
      });
      expect(regen.status).toBe(200);
      const { pin } = (await regen.json()) as { pin: string };
      const ok = await fetch(`${base}/api/pair`, { method: "POST", body: JSON.stringify({ pin, name: "Phone" }) });
      expect(ok.status).toBe(200);
    } finally {
      srv.stop();
    }
  });

  test("hashToken is sha256 hex", () => {
    expect(hashToken("a")).toBe("ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb");
  });
});

describe("token cookie and expiry helpers", () => {
  test("cookieToken picks pd_token out of a cookie header", async () => {
    const { cookieToken, tokenCookie, isExpired, TOKEN_TTL_MS } = await import("../src/pairing");
    expect(cookieToken("a=1; pd_token=abc; b=2")).toBe("abc");
    expect(cookieToken("pd_token=abc")).toBe("abc");
    expect(cookieToken("xpd_token=abc")).toBeUndefined();
    expect(cookieToken("pd_token=")).toBeUndefined();
    expect(cookieToken(null)).toBeUndefined();
    expect(tokenCookie("t")).toBe("pd_token=t; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax");
    const t0 = Date.parse("2026-01-01T00:00:00Z");
    expect(isExpired({ createdAt: new Date(t0).toISOString(), expiresAt: new Date(t0 + 1000).toISOString() }, t0 + 999)).toBe(false);
    expect(isExpired({ createdAt: new Date(t0).toISOString(), expiresAt: new Date(t0 + 1000).toISOString() }, t0 + 1001)).toBe(true);
    expect(isExpired({ createdAt: new Date(t0).toISOString() }, t0 + TOKEN_TTL_MS - 1)).toBe(false);
    expect(isExpired({ createdAt: new Date(t0).toISOString(), lastSeen: new Date(t0 + 10_000).toISOString() }, t0 + TOKEN_TTL_MS + 5_000)).toBe(false);
    expect(isExpired({ createdAt: new Date(t0).toISOString() }, t0 + TOKEN_TTL_MS + 1)).toBe(true);
  });
});

describe("localHostName", () => {
  test("macOS LocalHostName when valid, else the first label of the hostname", async () => {
    const { localHostName } = await import("../src/net");
    const { hostname } = await import("node:os");
    const fallback = hostname().split(".")[0]!.replace(/[^A-Za-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "localhost";
    if (process.platform === "darwin") {
      expect(await localHostName(async (argv) => { expect(argv).toEqual(["scutil", "--get", "LocalHostName"]); return "Howz-MacBook\n"; })).toBe("Howz-MacBook");
      expect(await localHostName(async () => "bad name!")).toBe(fallback);
      expect(await localHostName(async () => { throw new Error("no scutil"); })).toBe(fallback);
    } else {
      expect(await localHostName(async () => "ignored")).toBe(fallback);
    }
  });
});
