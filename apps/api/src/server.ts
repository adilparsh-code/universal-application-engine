import { createServer } from "node:http";
import { createServiceHealth } from "@uae/contracts";

const port = Number(process.env.PORT ?? 3001);

const server = createServer((request, response) => {
  if (request.method === "GET" && request.url === "/health") {
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(createServiceHealth("uae-api")));
    return;
  }

  response.writeHead(404, { "content-type": "application/json" });
  response.end(JSON.stringify({ error: "not_found" }));
});

server.listen(port, () => {
  process.stdout.write(`uae-api listening on ${port}\n`);
});

function shutdown(signal: NodeJS.Signals): void {
  process.stdout.write(`received ${signal}; shutting down\n`);
  server.close((error) => {
    if (error) {
      process.stderr.write(`shutdown error: ${error.message}\n`);
      process.exitCode = 1;
    }
  });
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
