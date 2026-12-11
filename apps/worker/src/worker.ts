const shutdownSignals: NodeJS.Signals[] = ["SIGINT", "SIGTERM"];

process.stdout.write("uae-worker started; no queue configured yet\n");

for (const signal of shutdownSignals) {
  process.once(signal, () => {
    process.stdout.write(`uae-worker received ${signal}; stopping\n`);
    process.exitCode = 0;
  });
}
