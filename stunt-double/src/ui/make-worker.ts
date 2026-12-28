export const makeWorker = () => new Worker(new URL("./night.worker.ts", import.meta.url), { type: "module" });
