// Stand-in files.
export const bytes = (body: Uint8Array | ArrayBuffer, type: string) => new Response(body as BodyInit, { headers: { "Content-Type": type } });

/** The pictures are copied to public/_sample by scripts/sample-data.mjs. Outside a browser, one blank pixel does. */
export async function formatPicture(id: string) {
  if (typeof window === "undefined") return Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));
  return (await fetch(`/_sample/formats/${id}.png`)).arrayBuffer();
}

/** A one-page PDF holding one line of text. */
export function pdf(text: string) {
  const line = text.normalize("NFD").replace(/[^\x20-\x7e]/g, "").replace(/[\\()]/g, "\\$&"), draw = `BT /F1 16 Tf 56 760 Td (${line}) Tj 0 -26 Td /F1 11 Tf (Sample file) Tj ET`;
  const parts = ["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>", "<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>", `<</Length ${draw.length}>>stream\n${draw}\nendstream`, "<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>"];
  let out = "%PDF-1.4\n";
  const at = parts.map((part, i) => { const start = out.length; out += `${i + 1} 0 obj${part}endobj\n`; return start; }), table = out.length;
  out += `xref\n0 ${parts.length + 1}\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, "0")} 00000 n \n`).join("")}trailer<</Size ${parts.length + 1}/Root 1 0 R>>\nstartxref\n${table}\n%%EOF`;
  return new TextEncoder().encode(out);
}
