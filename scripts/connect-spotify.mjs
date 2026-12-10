import { createHash, randomBytes } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";
import { createServer } from "node:http";

const host = "127.0.0.1";
const port = 4382;
const callback = `http://${host}:${port}/callback`;
const clientId = process.argv[2];
const envFile = new URL("../.env.local", import.meta.url);
const tempFile = new URL(`../.env.spotify-setup-${process.pid}.tmp`, import.meta.url);

if (!/^[a-f\d]{32}$/i.test(clientId ?? "")) {
  console.error("Uso: node scripts/connect-spotify.mjs CLIENT_ID");
  process.exit(1);
}

const state = randomBytes(32).toString("base64url");
const verifier = randomBytes(48).toString("base64url");
const authorize = new URL("https://accounts.spotify.com/authorize");
authorize.search = new URLSearchParams({
  client_id: clientId,
  response_type: "code",
  redirect_uri: callback,
  scope: "user-read-currently-playing user-read-recently-played",
  code_challenge_method: "S256",
  code_challenge: createHash("sha256").update(verifier).digest("base64url"),
  state,
  show_dialog: "true",
}).toString();

let handling = false;
const server = createServer(async (request, response) => {
  const url = new URL(request.url, callback);
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("Referrer-Policy", "no-referrer");
  if (request.method === "GET" && url.pathname === "/") {
    response.writeHead(302, { Location: authorize.href }).end();
    return;
  }
  if (request.method !== "GET" || url.pathname !== "/callback" || url.searchParams.get("state") !== state) {
    response.writeHead(404).end();
    return;
  }
  if (handling) {
    response.writeHead(409).end();
    return;
  }
  handling = true;
  response.setHeader("Content-Type", "text/plain; charset=utf-8");
  try {
    const code = url.searchParams.get("code");
    if (!code || url.searchParams.has("error")) throw new Error("Spotify no concedió la autorización.");

    const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: callback,
        client_id: clientId,
        code_verifier: verifier,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const tokens = await tokenResponse.json();
    if (!tokenResponse.ok || !/^[a-z\d._~+/=-]+$/i.test(tokens.refresh_token ?? "")) {
      throw new Error("Spotify no entregó un token de renovación. Revisa el Client ID y la URL de redirección.");
    }
    let previous = "";
    try {
      previous = await readFile(envFile, "utf8");
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    const settings = previous.split(/\r?\n/)
      .filter(line => !/^\s*(?:export\s+)?SPOTIFY_(?:CLIENT_ID|REFRESH_TOKEN)\s*=/.test(line))
      .join("\n").trimEnd();
    const next = [settings, `SPOTIFY_CLIENT_ID=${clientId}`, `SPOTIFY_REFRESH_TOKEN=${tokens.refresh_token}`]
      .filter(Boolean).join("\n") + "\n";
    await writeFile(tempFile, next, { mode: 0o600, flag: "wx" });
    await rename(tempFile, envFile);

    response.end("Spotify quedó conectado localmente. Puedes cerrar esta pestaña.");
    console.log("Credenciales guardadas en .env.local. Reinicia Next.js para probar la conexión.");
  } catch (error) {
    process.exitCode = 1;
    response.writeHead(400).end("No se pudo conectar Spotify. Revisa la terminal.");
    console.error(error instanceof Error ? error.message : "No se pudo conectar Spotify.");
  } finally {
    server.close();
  }
});

server.on("error", error => {
  console.error(error.code === "EADDRINUSE" ? `El puerto ${port} ya está ocupado.` : "No se pudo iniciar la conexión local.");
  process.exitCode = 1;
});
server.listen(port, host, () => console.log(`Abre http://${host}:${port}/ para autorizar Spotify.`));
setTimeout(() => server.close(), 10 * 60_000).unref();
