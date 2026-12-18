import { ACTION_TYPES, WIDGET_KINDS, type Layout } from "../config";
import { layoutGrid } from "./ascii";
import { OPERATIONS, THEME_KEYS, WIDGET_SIZE } from "./ops";

export type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

/** The running agent's localhost REST API. */
export class AgentApi {
  constructor(private port: number, private fetchFn: Fetch = fetch) {}

  private async call(path: string, init?: RequestInit): Promise<any> {
    let res: Response;
    try {
      // the agent rejects mutating requests without the CSRF header and a JSON content type
      const headers = { "x-nookdeck": "1", ...(init?.body !== undefined ? { "content-type": "application/json" } : {}), ...(init?.headers as Record<string, string> | undefined) };
      res = await this.fetchFn(`http://127.0.0.1:${this.port}${path}`, { ...init, headers });
    } catch {
      throw new Error(`Nookdeck agent is not reachable on port ${this.port}. Start it with "nookdeck" (or pass --port to the mcp command).`);
    }
    const text = await res.text();
    let body: any;
    try { body = text ? JSON.parse(text) : null; } catch { body = text; }
    if (!res.ok) throw new Error(`agent answered ${res.status}: ${body?.error ?? text}`);
    return body;
  }
  getLayout(): Promise<Layout> { return this.call("/api/layout"); }
  putLayout(l: Layout) { return this.call("/api/layout", { method: "PUT", body: JSON.stringify(l) }); }
  apps(): Promise<{ name: string; bundleId?: string }[]> { return this.call("/api/apps"); }
  catalog(): Promise<any> { return this.call("/api/icons/catalog"); }
  history() { return this.call("/api/layout/history"); }
  undo(): Promise<{ ok: boolean; layout: Layout }> { return this.call("/api/layout/undo", { method: "POST", body: "{}" }); }
  askPhone(body: { questions: any[]; project?: string; cwd?: string; timeoutSec?: number }): Promise<{ status: string; answers: Record<string, string> | null }> {
    return this.call("/api/questions", { method: "POST", body: JSON.stringify(body) });
  }
  notifyPhone(body: { title: string; body?: string; level?: "info" | "warn" | "alert"; ttl?: number; source?: string }): Promise<{ ok: boolean; id: string; phones?: number }> {
    return this.call("/api/notify", { method: "POST", body: JSON.stringify(body) });
  }
}

export interface ToolDef { name: string; description: string; inputSchema: Record<string, unknown> }
const obj = (properties: Record<string, unknown>, required: string[] = []) => ({ type: "object", properties, required, additionalProperties: false });
const page = { type: "string", description: "Page id or name" };
const id = { type: "string", description: "Item id (see get_layout)" };

export const TOOLS: ToolDef[] = [
  { name: "get_layout", description: "Current deck layout: an ASCII grid per page plus the legend (item ids, kinds, positions, sizes) and, with json:true, the raw JSON. Always call this first.", inputSchema: obj({ pageId: { type: "string", description: "Only this page (id or name); all pages when omitted" }, page: { type: "string", description: "Alias of pageId" }, json: { type: "boolean", description: "Also return the raw JSON (of the requested page only when one is given)" } }) },
  { name: "list_widgets", description: `Widget kinds and their default sizes (columns x rows): ${WIDGET_KINDS.map((k) => `${k} ${WIDGET_SIZE[k].join("x")}`).join(", ")}. Action types for buttons: ${ACTION_TYPES.join(", ")}.`, inputSchema: obj({}) },
  { name: "search_icons", description: "Search the Tabler icon catalog and lobe: brand marks by name or keyword. Use the returned name as the item icon (brands as lobe:<name>). Installed apps can use app:<bundleId> (see list_apps).", inputSchema: obj({ query: { type: "string" }, limit: { type: "integer", description: "Default 20" } }, ["query"]) },
  { name: "list_apps", description: "Installed Mac apps with bundle ids. A button icon app:<bundleId> shows the app's own icon; an open action can use bundle:<bundleId>.", inputSchema: obj({ query: { type: "string", description: "Filter by name" } }) },
  { name: "add_item", description: "Add a button (kind button: label, icon, color, action) or widget (kind widget: widget, plus provider/clock/metric/quota options) to a page. Without x/y it takes the first free spot; with x/y tiles in the way are pushed aside. Widgets default to their preferred size and shrink on crowded pages.", inputSchema: obj({ page, kind: { enum: ["button", "widget"] }, id: { type: "string", description: "Optional custom id" }, label: { type: "string" }, icon: { type: "string" }, color: { type: "string", description: "CSS colour, e.g. #ff6b35" }, action: { type: "object", description: `{type: one of ${ACTION_TYPES.join("|")}, ...fields}` }, widget: { enum: [...WIDGET_KINDS] }, provider: { type: "string" }, x: { type: "integer" }, y: { type: "integer" }, w: { type: "integer" }, h: { type: "integer" } }, ["page", "kind"]) },
  { name: "update_item", description: "Change fields of an item (label, icon, color, action, style, textColor, hideLabel, widget options). Set a field to null to remove it. Position and size: use move_item / resize_item.", inputSchema: obj({ page, id, changes: { type: "object" } }, ["page", "id", "changes"]) },
  { name: "move_item", description: "Move an item to cell x,y (0-based), optionally onto another page with toPage. Tiles in the way are pushed to the nearest free spot; rejected when nothing fits.", inputSchema: obj({ page, id, x: { type: "integer" }, y: { type: "integer" }, toPage: page }, ["page", "id", "x", "y"]) },
  { name: "resize_item", description: "Resize an item to w x h cells.", inputSchema: obj({ page, id, w: { type: "integer" }, h: { type: "integer" } }, ["page", "id", "w", "h"]) },
  { name: "remove_item", description: "Remove an item from a page.", inputSchema: obj({ page, id }, ["page", "id"]) },
  { name: "add_page", description: "Add a page (default 8 columns x 3 rows).", inputSchema: obj({ name: { type: "string" }, id: { type: "string" }, columns: { type: "integer" }, rows: { type: "integer" } }, ["name"]) },
  { name: "update_page", description: "Rename a page or change its grid size (refused when items would fall outside).", inputSchema: obj({ page, name: { type: "string" }, columns: { type: "integer" }, rows: { type: "integer" } }, ["page"]) },
  { name: "remove_page", description: "Remove a page (not the last one, and not one that buttons switch to).", inputSchema: obj({ page }, ["page"]) },
  { name: "set_theme", description: `Merge theme fields (${THEME_KEYS.join(", ")}). null removes a field; replace:true starts from an empty theme.`, inputSchema: obj({ theme: { type: "object" }, replace: { type: "boolean" } }, ["theme"]) },
  { name: "preview_changes", description: "Dry run: apply one or more operations to the current layout WITHOUT saving and show the resulting ASCII grid. Call it before saving anything non-trivial.", inputSchema: obj({ operations: { type: "array", description: "[{tool: 'add_item'|'move_item'|..., args: {...}}]", items: { type: "object" } } }, ["operations"]) },
  { name: "undo", description: "Revert the last saved layout change (up to 50 are kept). Phones update immediately.", inputSchema: obj({}) },
  {
    name: "ask_on_phone",
    description: "Show a multiple-choice question card on the connected phone and wait for the user's reply (the user can also type a custom answer or hand it back to the terminal). Pass either a single question (`question` + `options`) or `questions` (1-4 items).",
    inputSchema: obj({
      question: { type: "string", description: "Single question text (shorthand when asking 1 question)" },
      header: { type: "string", description: "Short badge label for a single question (max 40 chars)" },
      options: { type: "array", description: "Choices for a single question: strings or {label, description?} objects (1-12 items)" },
      multiSelect: { type: "boolean", description: "Allow selecting multiple options for a single question" },
      questions: {
        type: "array",
        description: "1-4 questions, each {question, header?, multiSelect?, options: (string | {label, description?})[]}",
        items: { type: "object" },
      },
      project: { type: "string", description: "Short label shown as the card subtitle (e.g. project or tool name)" },
      cwd: { type: "string", description: "Working directory (used to infer project name when project is omitted)" },
      timeoutSec: { type: "integer", description: "Seconds to wait for an answer (5-590, default 180)" },
    }),
  },
  {
    name: "notify_phone",
    description: "Send a notification banner to connected phones (also stored in the Notifications widget).",
    inputSchema: obj({
      title: { type: "string", description: "Notification headline" },
      body: { type: "string", description: "Optional detail text" },
      level: { enum: ["info", "warn", "alert"], description: "Visual severity (default info)" },
      ttl: { type: "integer", description: "Optional auto-expire time in seconds" },
    }, ["title"]),
  },
];

export interface ToolResult { text: string; isError?: boolean }
const ok = (text: string): ToolResult => ({ text });
const err = (text: string): ToolResult => ({ text, isError: true });

export function applyOperation(layout: Layout, name: string, args: Record<string, any>) {
  const op = OPERATIONS[name];
  if (!op) return { ok: false as const, reason: `unknown operation "${name}" (known: ${Object.keys(OPERATIONS).join(", ")})` };
  return op(layout, args ?? {});
}

export async function callTool(api: AgentApi, name: string, args: Record<string, any> = {}): Promise<ToolResult> {
  try {
    if (name === "get_layout") {
      const layout = await api.getLayout();
      const ref = typeof args.pageId === "string" && args.pageId ? args.pageId : typeof args.page === "string" && args.page ? args.page : undefined;
      let pages = layout.pages;
      if (ref !== undefined) {
        pages = layout.pages.filter((p) => p.id === ref || p.name.toLowerCase() === ref.toLowerCase());
        if (!pages.length) return err(`no page "${ref}" (pages: ${layout.pages.map((p) => `${p.id} "${p.name}"`).join(", ")})`);
      }
      const grid = pages.map((p) => layoutGrid(layout, p.id)).join("\n\n");
      const theme = layout.theme ? `\nTheme: ${JSON.stringify(layout.theme)}` : "";
      const raw = ref !== undefined ? { ...layout, pages } : layout;
      return ok(grid + theme + (args.json ? `\n\n${JSON.stringify(raw, null, 2)}` : ""));
    }
    if (name === "list_widgets") return ok(TOOLS.find((t) => t.name === "list_widgets")!.description);
    if (name === "search_icons") {
      const q = String(args.query ?? "").toLowerCase().trim();
      if (!q) return err("query is required");
      const limit = Math.max(1, Math.min(100, Number(args.limit) || 20));
      const cat = await api.catalog();
      const hits: { name: string; score: number; note: string }[] = [];
      for (const [n, v] of Object.entries<any>(cat.icons ?? {})) {
        const tags: string[] = Array.isArray(v.t) ? v.t : String(v.t ?? "").split(/[\s,]+/);
        const score = n === q ? 0 : n.startsWith(q) ? 1 : n.includes(q) ? 2 : tags.some((t) => t === q) ? 3 : tags.some((t) => t.includes(q)) ? 4 : 99;
        if (score < 99) hits.push({ name: n, score, note: v.c ?? "" });
      }
      for (const n of Object.keys(cat.brands ?? {})) {
        const score = n === q ? 0 : n.startsWith(q) ? 1 : n.includes(q) ? 2 : 99;
        if (score < 99) hits.push({ name: `lobe:${n}`, score, note: "brand" });
      }
      hits.sort((a, b) => a.score - b.score || a.name.length - b.name.length || a.name.localeCompare(b.name));
      return ok(hits.length ? hits.slice(0, limit).map((h) => `${h.name}  (${h.note})`).join("\n") : `no icon matches "${q}"`);
    }
    if (name === "list_apps") {
      const q = String(args.query ?? "").toLowerCase();
      const apps = (await api.apps()).filter((a) => !q || a.name.toLowerCase().includes(q));
      return ok(apps.length ? apps.slice(0, 200).map((a) => `${a.name}  app:${a.bundleId ?? "?"}`).join("\n") : "no apps found");
    }
    if (name === "undo") {
      const r = await api.undo();
      return ok(`Undone. Current layout:\n\n${layoutGrid(r.layout)}`);
    }
    if (name === "ask_on_phone") {
      const normOptions = (raw: unknown) =>
        Array.isArray(raw) ? raw.map((o) => (typeof o === "string" ? { label: o } : o)) : raw;
      const normQuestion = (q: any) => (q && typeof q === "object" && !Array.isArray(q) ? { ...q, options: normOptions(q.options) } : q);
      let questions: any[];
      if (Array.isArray(args.questions)) {
        questions = args.questions.map(normQuestion);
      } else if (typeof args.question === "string" && args.question.trim()) {
        questions = [normQuestion({
          question: args.question,
          ...(typeof args.header === "string" ? { header: args.header } : {}),
          ...(args.multiSelect ? { multiSelect: true } : {}),
          options: args.options,
        })];
      } else {
        return err('provide either "question" + "options" or a "questions" array');
      }
      const res = await api.askPhone({
        questions,
        ...(typeof args.project === "string" && args.project.trim() ? { project: args.project.trim() } : {}),
        ...(typeof args.cwd === "string" && args.cwd.trim() ? { cwd: args.cwd.trim() } : {}),
        ...(typeof args.timeoutSec === "number" && Number.isFinite(args.timeoutSec) ? { timeoutSec: args.timeoutSec } : {}),
      });
      if (res.status === "answered" && res.answers) {
        return ok(JSON.stringify({ status: "answered", answers: res.answers }, null, 2));
      }
      const reason: Record<string, string> = {
        no_phone: "No phone is currently connected to Nookdeck. Ask the user directly instead.",
        released: "The user handed the question back to the terminal. Ask the user directly instead.",
        timeout: "Timed out waiting for a reply on the phone. Ask the user directly instead.",
        cancelled: "The question request was cancelled.",
      };
      return ok(JSON.stringify({ status: res.status, answers: null, message: reason[res.status] ?? "No answer received from the phone." }, null, 2));
    }
    if (name === "notify_phone") {
      const title = typeof args.title === "string" ? args.title.trim() : "";
      if (!title) return err("title is required");
      const res = await api.notifyPhone({
        title,
        ...(typeof args.body === "string" && args.body ? { body: args.body } : {}),
        ...(args.level ? { level: args.level } : {}),
        ...(typeof args.ttl === "number" && Number.isFinite(args.ttl) ? { ttl: args.ttl } : {}),
        source: "mcp",
      });
      const n = typeof res.phones === "number" ? res.phones : undefined;
      if (n === 0) return ok(`Notification queued (id: ${res.id}). No phone is connected right now; it will appear when a phone reconnects.`);
      return ok(`Notification sent (id: ${res.id}${n !== undefined ? `, ${n} phone${n === 1 ? "" : "s"} connected` : ""}).`);
    }
    if (name === "preview_changes") {
      const ops = args.operations;
      if (!Array.isArray(ops) || !ops.length) return err('"operations" must be a non-empty array of {tool, args}');
      let layout = await api.getLayout();
      const notes: string[] = [];
      for (const [i, o] of ops.entries()) {
        const r = applyOperation(layout, String(o?.tool), o?.args ?? {});
        if (!r.ok) return err(`operation ${i + 1} (${o?.tool}) failed: ${r.reason}`);
        layout = r.layout;
        notes.push(`${i + 1}. ${r.note}`);
      }
      return ok(`Preview only, nothing saved.\n${notes.join("\n")}\n\n${layoutGrid(layout)}`);
    }
    if (OPERATIONS[name]) {
      const r = applyOperation(await api.getLayout(), name, args);
      if (!r.ok) return err(r.reason);
      await api.putLayout(r.layout);
      const pageRef = typeof args.toPage === "string" ? args.toPage : typeof args.page === "string" ? args.page : undefined;
      return ok(`${r.note}. Saved; connected phones updated.\n\n${layoutGrid(r.layout, pageRef && r.layout.pages.some((p) => p.id === pageRef) ? pageRef : undefined)}`);
    }
    return err(`unknown tool "${name}"`);
  } catch (e: any) {
    return err(e?.message ?? String(e));
  }
}
