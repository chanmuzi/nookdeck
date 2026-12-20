import { describe, expect, test } from "bun:test";
import { validateLayout, MEDIA_ARTWORKS } from "../src/config";
import { artworkSpins } from "../web/deck/src/now-playing-utils";

// A Now playing tile can draw its album art three ways (item.media.artwork): the spinning record (default), the same record standing
// still, or the square artwork uncropped. The spinning disc crops square covers and some people find the motion distracting.
describe("album art style", () => {
  const page = (media: unknown) => ({ version: 1, pages: [{ id: "p", name: "P", columns: 4, rows: 2, items: [{ id: "np", kind: "widget", widget: "nowplaying", w: 4, h: 2, media }] }] });
  const item = (media: unknown) => (validateLayout(page(media)).pages[0]!.items[0] as any).media;

  test("still and square round-trip, alone or with a pinned player", () => {
    expect(item({ artwork: "still" })).toEqual({ artwork: "still" });
    expect(item({ artwork: "square" })).toEqual({ artwork: "square" });
    expect(item({ app: "Spotify", artwork: "square" })).toEqual({ app: "Spotify", artwork: "square" });
  });

  test("disc is the default, so it is not stored", () => {
    expect(item({ artwork: "disc" })).toBeUndefined();
    expect(item({ app: "Spotify", artwork: "disc" })).toEqual({ app: "Spotify" });
    expect(item({ artwork: null })).toBeUndefined();
  });

  test("an unknown style is refused", () => {
    expect(() => validateLayout(page({ artwork: "spin" }))).toThrow("media.artwork must be one of disc, still, square");
    expect(() => validateLayout(page({ artwork: 1 }))).toThrow("media.artwork must be one of");
  });

  test("the styles are the three the picker offers, disc first", () => {
    expect(MEDIA_ARTWORKS).toEqual(["disc", "still", "square"]);
  });

  test("only the default record spins", () => {
    expect(artworkSpins(undefined)).toBe(true);
    expect(artworkSpins("disc")).toBe(true);
    expect(artworkSpins("still")).toBe(false);
    expect(artworkSpins("square")).toBe(false);
  });
});
