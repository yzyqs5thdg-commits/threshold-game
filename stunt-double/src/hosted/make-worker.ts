export const makeWorker = () => new Worker(new URL("night.js", document.baseURI));
