import { BUILD } from '../build';

// The deployment's version, built into a static file. A page left open in a phone's browser tab compares it with the
// version it was built with (see the update check in layout.tsx) and reloads once a newer deployment is live.
export const dynamic = 'force-static';

export function GET() {
  return new Response(BUILD, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
