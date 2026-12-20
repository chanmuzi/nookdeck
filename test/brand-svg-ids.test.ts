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

  test("quoted url() references, single-quoted attributes and spacing are renamed consistently", () => {
    const body = `<linearGradient id='g'/><mask id = "m"/><path style="fill:url('#g')" mask='url( "#m" )'/><use href='#g'/><use xlink:href = " #m"/>`;
    expect(uniqueSvgIds(body, "-x1")).toBe(
      `<linearGradient id='g-x1'/><mask id = "m-x1"/><path style="fill:url('#g-x1')" mask='url("#m-x1")'/><use href='#g-x1'/><use xlink:href = "#m-x1"/>`,
    );
  });

  test("CSS id selectors in <style> follow their element, color literals and declarations stay", () => {
    const body = "<style>#p{fill:#fff;stroke:url(#g)} #p:hover,#fff{fill:red}@media (x){#p{opacity:.5}}</style><path id=\"p\"/><linearGradient id=\"g\"/>";
    expect(uniqueSvgIds(body, "-x1")).toBe(
      "<style>#p-x1{fill:#fff;stroke:url(#g-x1)} #p-x1:hover,#fff{fill:red}@media (x){#p-x1{opacity:.5}}</style><path id=\"p-x1\"/><linearGradient id=\"g-x1\"/>",
    );
  });

  test("at-rule conditions and attribute selector values keep their colors even when an id has the same name", () => {
    const body = '<style>@supports (color: #fff) { #p { fill: red } } path[fill="#fff"],#fff{opacity:1}</style><path id="fff"/><path id="p"/>';
    expect(uniqueSvgIds(body, "-x1")).toBe(
      '<style>@supports (color: #fff) { #p-x1 { fill: red } } path[fill="#fff"],#fff-x1{opacity:1}</style><path id="fff-x1"/><path id="p-x1"/>',
    );
  });

  test("a selector after a statement at-rule (@namespace ...;) is still renamed, the at-rule text is kept", () => {
    const body = '<style>@namespace s "http://www.w3.org/2000/svg"; s|path#p{fill:red}</style><path id="p"/>';
    expect(uniqueSvgIds(body, "-x1")).toBe('<style>@namespace s "http://www.w3.org/2000/svg"; s|path#p-x1{fill:red}</style><path id="p-x1"/>');
  });

  test("a comment before an at-rule does not turn its condition into a selector", () => {
    const body = "<style>/* note */ @supports (color: #fff) { #p { fill: red } }</style><path id=\"fff\"/><path id=\"p\"/>";
    expect(uniqueSvgIds(body, "-x1")).toBe("<style>/* note */ @supports (color: #fff) { #p-x1 { fill: red } }</style><path id=\"fff-x1\"/><path id=\"p-x1\"/>");
  });

  test("[href] attribute selectors follow the element they point at, other attribute values stay", () => {
    const body = `<style>use[href="#p"],use[xlink|href='#p']{fill:red} path[fill="#p"]{opacity:1}</style><defs><path id="p"/></defs><use href="#p"/>`;
    expect(uniqueSvgIds(body, "-x1")).toBe(
      `<style>use[href="#p-x1"],use[xlink|href='#p-x1']{fill:red} path[fill="#p"]{opacity:1}</style><defs><path id="p-x1"/></defs><use href="#p-x1"/>`,
    );
  });

  test("a quoted attribute value containing ] is kept whole", () => {
    const body = '<style>path[data-label="]#fff"]{fill:red}</style><path id="fff"/>';
    expect(uniqueSvgIds(body, "-x1")).toBe('<style>path[data-label="]#fff"]{fill:red}</style><path id="fff-x1"/>');
  });

  test("a ; inside a comment or a quoted value is not a statement boundary", () => {
    const comment = "<style>/* note; */ @supports (color: #fff) { #p { fill: red } }</style><path id=\"fff\"/><path id=\"p\"/>";
    expect(uniqueSvgIds(comment, "-x1")).toBe("<style>/* note; */ @supports (color: #fff) { #p-x1 { fill: red } }</style><path id=\"fff-x1\"/><path id=\"p-x1\"/>");
    const quoted = '<style>[data-note="a;#p"]#p{fill:red}</style><path id="p" data-note="a;#p"/>';
    expect(uniqueSvgIds(quoted, "-x1")).toBe('<style>[data-note="a;#p"]#p-x1{fill:red}</style><path id="p-x1" data-note="a;#p"/>');
  });

  test("only exact [href] matches follow the rename; prefix and substring tests keep their value", () => {
    const body = '<style>use[href^="#p"]{fill:red} use[*|href="#p"]{opacity:1}</style><path id="p"/><path id="prefix"/><use href="#prefix"/>';
    expect(uniqueSvgIds(body, "-x1")).toBe(
      '<style>use[href^="#p"]{fill:red} use[*|href="#p-x1"]{opacity:1}</style><path id="p-x1"/><path id="prefix-x1"/><use href="#prefix-x1"/>',
    );
  });

  test("an end test on href gets the suffix, contains and prefix tests still match the renamed value", () => {
    const body = '<style>use[href$="#p"]{fill:red} use[href*="#p"],use[href|="#p"]{opacity:1}</style><path id="p"/><use href="#p"/>';
    expect(uniqueSvgIds(body, "-x1")).toBe(
      '<style>use[href$="#p-x1"]{fill:red} use[href*="#p"],use[href|="#p"]{opacity:1}</style><path id="p-x1"/><use href="#p-x1"/>',
    );
  });

  test("braces and ; inside comments or quoted values do not split the sheet", () => {
    const braces = "<style>/* } */ @supports (color: #fff) { #p { fill: red } }</style><path id=\"fff\"/><path id=\"p\"/>";
    expect(uniqueSvgIds(braces, "-x1")).toBe("<style>/* } */ @supports (color: #fff) { #p-x1 { fill: red } }</style><path id=\"fff-x1\"/><path id=\"p-x1\"/>");
    const inSelector = '<style>#p[data-label=";"]{fill:red} #q /* ; */ {opacity:1}</style><path id="p" data-label=";"/><path id="q"/>';
    expect(uniqueSvgIds(inSelector, "-x1")).toBe('<style>#p-x1[data-label=";"]{fill:red} #q-x1 /* ; */ {opacity:1}</style><path id="p-x1" data-label=";"/><path id="q-x1"/>');
  });

  test("references to names that are not ids in the markup are left alone", () => {
    expect(uniqueSvgIds('<path id="a" fill="url(#b)"/><use href="#c"/>', "-x1")).toBe('<path id="a-x1" fill="url(#b)"/><use href="#c"/>');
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
