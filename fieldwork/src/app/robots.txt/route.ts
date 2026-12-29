/** Only the demo site may be crawled. The staff page shows the crawler obeying a Disallow line. */
export function GET() {
  const body = ["User-agent: *", "Allow: /demo/", "Disallow: /demo/juniper/staff", "Disallow: /", ""].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
