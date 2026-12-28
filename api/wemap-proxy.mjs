// Proxy WeMap: token chi nam trong bien moi truong WEMAP_TOKEN tren server.
// Trinh duyet khong nhan token that; ham nay thay key/access_token gia bang token server.
export const config = { runtime: "edge" };
const ALLOWED_HOSTS = new Set(["apis.wemap.asia", "alpha-api.wemap.asia", "cdn.wemap.asia"]);
const ALLOWED_PATH = /^\/(v2\/)?(styles|data|fonts|tiles|raster|sprites|glyphs|geocode-1|geocode-2|route-api|route|e1)(\/|$)/;
const hits = new Map();

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function rateLimited(request) {
  const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-forwarded-for") || "unknown";
  const now = Date.now();
  const windowMs = 60_000;
  const max = 600; // tile/style/font cua mot phien ban do; van chan vong lap bat thuong
  const arr = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > max;
}

export default async (request) => {
  const token = process.env.WEMAP_TOKEN;
  if (!["GET", "POST", "HEAD"].includes(request.method)) return json(405, { error: "Method not allowed" });
  if (!token) {
    // Ban lab khong co secret rieng: forward server-side sang proxy production
    // (noi token nam trong bien moi truong), trinh duyet khong nhan token that.
    const incoming = new URL(request.url);
    if (incoming.hostname === "hanoi-market-research.vercel.app") {
      return json(500, { error: "WEMAP_TOKEN chua duoc cau hinh tren server" });
    }
    const upstreamUrl = "https://hanoi-market-research.vercel.app/api/wemap-proxy" + incoming.search;
    const headers = new Headers();
    for (const name of ["accept", "content-type", "range", "origin", "referer", "x-forwarded-for"]) {
      const value = request.headers.get(name);
      if (value) headers.set(name, value);
    }
    headers.set("user-agent", "HanoiMarketLab-WeMapProxyForward/1.0");
    let upstream;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      try {
        upstream = await fetch(upstreamUrl, {
          method: request.method,
          headers,
          body: request.method === "POST" ? await request.arrayBuffer() : undefined,
          redirect: "follow",
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timer);
      }
    } catch {
      return json(502, { error: "WeMap upstream timeout or connection failed" });
    }
    const outHeaders = new Headers();
    for (const name of ["content-type", "etag", "last-modified", "content-range", "accept-ranges", "cache-control"]) {
      const value = upstream.headers.get(name);
      if (value) outHeaders.set(name, value);
    }
    outHeaders.set("x-content-type-options", "nosniff");
    return new Response(request.method === "HEAD" ? null : upstream.body, {
      status: upstream.status,
      headers: outHeaders,
    });
  }
  if (rateLimited(request)) return json(429, { error: "Too many WeMap requests" });

  const incoming = new URL(request.url);
  const rawTarget = incoming.searchParams.get("target");
  if (!rawTarget) return json(400, { error: "Missing target" });

  let target;
  try {
    target = new URL(rawTarget);
  } catch {
    return json(400, { error: "Invalid target" });
  }
  if (target.protocol !== "https:" || !ALLOWED_HOSTS.has(target.hostname) || !ALLOWED_PATH.test(target.pathname)) {
    return json(403, { error: "Target not allowed" });
  }

  // Giu dung ten tham so API yeu cau: route-api/geocode/style dung key=,
  // mot so endpoint khac dung access_token=. Chi thay gia tri gia bang token server.
  const hadAccessToken = target.searchParams.has("access_token");
  const hadKey = target.searchParams.has("key");
  target.searchParams.delete("key");
  target.searchParams.delete("access_token");
  if (hadAccessToken && !hadKey) {
    target.searchParams.set("access_token", token);
  } else {
    target.searchParams.set("key", token);
  }

  const headers = new Headers();
  for (const name of ["accept", "content-type", "range"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  headers.set("user-agent", "HanoiMarketResearch-WeMapProxy/1.0");
  const origin = request.headers.get("origin");
  if (origin) headers.set("referer", origin + "/");

  let upstream;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      upstream = await fetch(target, {
        method: request.method,
        headers,
        body: request.method === "POST" ? await request.arrayBuffer() : undefined,
        redirect: "follow",
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return json(502, { error: "WeMap upstream timeout or connection failed" });
  }

  const outHeaders = new Headers();
  for (const name of ["content-type", "etag", "last-modified", "content-range", "accept-ranges"]) { // Khong forward content-length: fetch da giai nen, giu length cu co the treo tile
    const value = upstream.headers.get(name);
    if (value) outHeaders.set(name, value);
  }
  const cacheable = request.method === "GET" && upstream.ok && /\/(styles|data|fonts|tiles|raster|sprites|glyphs)\//.test(target.pathname);
  outHeaders.set("cache-control", cacheable ? "public, max-age=3600, stale-while-revalidate=86400" : "no-store");
  outHeaders.set("x-content-type-options", "nosniff");

  // Style/data JSON nhung key that trong glyphs/source/tile URL: thay bang gia tri gia de token khong lo ra trinh duyet.
  const isJson=/json/.test(outHeaders.get("content-type")||"");
  if(isJson&&request.method!=="HEAD"){
    const text=(await upstream.text()).replace(/([?&](?:key|access_token)=)[^&"\\]+/g,"$1proxy");
    return new Response(text,{status:upstream.status,headers:outHeaders});
  }
  return new Response(request.method === "HEAD" ? null : upstream.body, {
    status: upstream.status,
    headers: outHeaders,
  });
};
