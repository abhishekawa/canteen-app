// GET /api/health
// A tiny "is the server alive?" check. Real hosting services call a URL like
// this to see whether the app is running.
export async function GET() {
  return Response.json({
    status: "ok",
    service: "smart-canteen",
    time: new Date().toISOString(),
  });
}
