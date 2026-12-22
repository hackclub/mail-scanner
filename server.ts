import { join, normalize, sep } from "node:path";

const UPSTREAM = "https://mail.hackclub.com/api/v1/letters";
const ID_RE = /^[A-Za-z0-9!_-]{1,64}$/;
const EXPAND_RE = /^[A-Za-z0-9,_-]{1,64}$/;
const DIST = join(import.meta.dir, "dist");

// webcam scanner wasm worker needs cross-origin isolation
const ISOLATION = {
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Embedder-Policy": "require-corp",
};

async function proxy(req: Request, id: string, path: string, query = "") {
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return new Response("Unauthorized", { status: 401 });
  if (!ID_RE.test(id)) return new Response("Invalid id", { status: 400 });

  try {
    const res = await fetch(`${UPSTREAM}/${encodeURIComponent(id)}${path}${query}`, {
      method: req.method,
      headers: { Authorization: auth, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10_000),
    });
    return new Response(await res.text(), {
      status: res.status,
      headers: { "content-type": res.headers.get("content-type") || "application/json" },
    });
  } catch (err) {
    console.error("Upstream error:", String(err).replace(/\n|\r/g, ""));
    return new Response("Upstream error", { status: 502 });
  }
}

async function serveStatic(pathname: string) {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  const filePath = normalize(join(DIST, decoded));
  if (filePath.startsWith(DIST + sep)) {
    const file = Bun.file(filePath);
    if (await file.exists()) return new Response(file);
  }
  // spa fallback, except for asset paths
  if (decoded.includes(".")) return new Response("Not found", { status: 404 });
  return new Response(Bun.file(join(DIST, "index.html")));
}

const server = Bun.serve({
  port: Number(process.env.PORT) || 3000,
  routes: {
    "/up": new Response("ok"),
    "/api/letters/:id": {
      GET: (req) => {
        const expand = new URL(req.url).searchParams.get("expand");
        const query =
          expand && EXPAND_RE.test(expand) ? `?expand=${encodeURIComponent(expand)}` : "";
        return proxy(req, req.params.id, "", query);
      },
    },
    "/api/letters/:id/mark_mailed": {
      POST: (req) => proxy(req, req.params.id, "/mark_mailed"),
    },
  },
  async fetch(req) {
    const res = await serveStatic(new URL(req.url).pathname);
    for (const [k, v] of Object.entries(ISOLATION)) res.headers.set(k, v);
    return res;
  },
});

console.log(`Server running on port ${server.port}`);
