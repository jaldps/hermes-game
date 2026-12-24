/** The mesh files (.bin) are gzip inside; this gives the bytes back. */
export async function unpack(url) { const r = await fetch(url); if (!r.ok) throw new Error(`${r.status} ${url}`); return new Response((await r.blob()).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
