import { markdown } from "../notebook";

export function GET() {
  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ODDITY.md"',
    },
  });
}
