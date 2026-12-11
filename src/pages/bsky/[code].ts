import type { APIRoute } from 'astro';
import { shortLink } from '../../lib/shortlinks';
export const prerender = false;
export const GET: APIRoute = ({ params }) => shortLink('bsky', params.code);
