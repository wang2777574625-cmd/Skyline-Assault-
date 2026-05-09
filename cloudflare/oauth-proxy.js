import http from "node:http";

const LISTEN_PORT = Number(process.env.CF_PROXY_PORT || 8976);
const TARGET_PORT = Number(process.env.CF_TARGET_PORT || 8978);
const TARGET_HOST = process.env.CF_TARGET_HOST || "127.0.0.1";

const server = http.createServer((req, res) => {
  console.log(`[proxy] ${req.method} ${req.url}`);

  const proxyReq = http.request(
    {
      host: TARGET_HOST,
      port: TARGET_PORT,
      method: req.method,
      path: req.url,
      headers: req.headers,
    },
    (proxyRes) => {
      console.log(`[proxy] upstream ${proxyRes.statusCode ?? 502}`);
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res);
    },
  );

  proxyReq.on("error", (error) => {
    console.error(`[proxy] error ${error.message}`);
    res.writeHead(502, { "content-type": "text/plain; charset=utf-8" });
    res.end(`OAuth proxy error: ${error.message}`);
  });

  req.pipe(proxyReq);
});

server.listen(LISTEN_PORT, "127.0.0.1", () => {
  console.log(
    `OAuth proxy listening on http://127.0.0.1:${LISTEN_PORT} -> http://${TARGET_HOST}:${TARGET_PORT}`,
  );
});
