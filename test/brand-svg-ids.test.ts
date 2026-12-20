import { describe, expect, test } from "bun:test";
import { BRANDS, iconSvg, uniqueSvgIds } from "../web/shared/icons";

const ids = (svg: string) => [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!);
const refs = (svg: string) => [...svg.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)].map((m) => (m[1] ?? m[2])!);

describe("uniqueSvgIds", () => {
  test("suffixes ids and every reference to them, nothing else", () => {
    const body = '<defs><linearGradient id="g"/><mask id="m"/></defs><path fill="url(#g)" mask="url(#m)" data-id="keep"/><use href="#g"/><use xlink:href="#m"/>';
    expect(uniqueSvgIds(body, "-x1")).toBe(
      '<defs><linearGradient id="g-x1"/><mask id="m-x1"/></defs><path fill="url(#g-x1)" mask="url(#m-x1)" data-id="keep"/><use href="#g-x1"/><use xlink:href="#m-x1"/>',
    );
  });

  test("no suffix or no ids: markup is returned as is", () => {
    expect(uniqueSvgIds('<path id="a" fill="url(#a)"/>', "")).toBe('<path id="a" fill="url(#a)"/>');
    expect(uniqueSvgIds('<path d="M0 0"/>', "-x1")).toBe('<path d="M0 0"/>');
  });
});

describe("brand marks drawn more than once", () => {
  test("the Codex mark paints its glyph through a gradient id (the case Safari broke)", () => {
    expect(ids(BRANDS.codex!.body).length).toBeGreaterThan(0);
    expect(refs(BRANDS.codex!.body).length).toBeGreaterThan(0);
  });

  test("two copies of every brand share no id, and each copy's references stay inside it", () => {
    for (const name of Object.keys(BRANDS)) {
      const a = iconSvg(name, { idSuffix: "-a" })!;
      const b = iconSvg(name, { idSuffix: "-b" })!;
      const shared = ids(a).filter((id) => ids(b).includes(id));
      expect({ name, shared }).toEqual({ name, shared: [] });
      for (const svg of [a, b]) {
        const missing = refs(svg).filter((r) => !ids(svg).includes(r));
        expect({ name, missing }).toEqual({ name, missing: [] });
      }
    }
  });

  test("without idSuffix the markup is unchanged", () => {
    for (const name of Object.keys(BRANDS)) expect(iconSvg(name)!).toContain(BRANDS[name]!.body);
  });
});
