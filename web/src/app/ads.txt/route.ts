import { publisherId } from '@/lib/adsConfig';
export function GET() {
  if (!publisherId) return new Response(null, {status:404});
  return new Response('google.com, ' + publisherId + ', DIRECT, f08c47fec0942fa0\n',
    {headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
