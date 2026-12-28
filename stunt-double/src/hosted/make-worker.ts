declare const NIGHT_CODE: string;
/** The night's code travels inside the page, because a locked-down viewer will not fetch it as a file. */
export const makeWorker = () => { const url = URL.createObjectURL(new Blob([NIGHT_CODE], { type: "text/javascript" })); try { return new Worker(url); } finally { setTimeout(() => URL.revokeObjectURL(url), 10_000); } };
