// Optional server-side PDF generation (Puppeteer / PDFKit on a Node host).
// Mobile MVP uses expo-print client-side (lib/pdf.ts).
// This stub documents the production path for branded server PDFs.

Deno.serve(async (req) => {
  const { type, id } = await req.json();
  return new Response(
    JSON.stringify({
      message: 'Use client expo-print for MVP. Wire Puppeteer here for server PDFs.',
      type,
      id,
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );
});
