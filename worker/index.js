/**
 * Airtrace Read-Only Notion Sync Worker (Cloudflare Workers)
 *
 * Required Environment Secrets / Variables (configure in Cloudflare Dashboard or `wrangler secret put`):
 *   - NOTION_TOKEN       (Secret)   : Notion Internal Integration token with Read content capability
 *   - NOTION_DATABASE_ID (Variable) : Target Notion database ID (with or without hyphens)
 *   - SYNC_KEY           (Secret)   : Your personal passphrase required in `Authorization: Bearer <SYNC_KEY>`
 *   - ALLOWED_ORIGIN     (Optional) : Restrict CORS origin (defaults to `*`)
 */

const NOTION_API_VERSION = '2022-06-28';

const FLIGHT_NUMBER_KEYS = ['航班号', 'Flight', 'Flight Number', 'flightNumber'];
const DEPARTURE_KEYS = ['起点', '出发', '出发地', 'Departure', 'From'];
const ARRIVAL_KEYS = ['终点', '到达', '目的地', 'Arrival', 'To'];
const DATE_KEYS = ['日期', 'Date', 'date'];
const AIRLINE_KEYS = ['航司', '航空公司', 'Airline', 'airline'];

function corsHeaders(request, env) {
  const allowed = (env.ALLOWED_ORIGIN || '*').trim();
  const origin = request.headers.get('Origin') || '*';
  const allowOrigin =
    allowed === '*'
      ? '*'
      : allowed
            .split(',')
            .map((s) => s.trim())
            .includes(origin)
        ? origin
        : allowed.split(',')[0].trim();

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '86400',
    'Cache-Control': 'no-store',
    Vary: 'Origin',
  };
}

function jsonResponse(body, status, request, env) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(request, env),
    },
  });
}

async function timingSafeEqual(a, b) {
  const enc = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i++) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

function pickProperty(props, candidateNames, fallbackType) {
  for (const name of candidateNames) {
    if (props[name]) return props[name];
  }
  if (fallbackType) {
    for (const prop of Object.values(props)) {
      if (prop && prop.type === fallbackType) return prop;
    }
  }
  return null;
}

function readText(prop) {
  if (!prop) return '';
  if (prop.type === 'title') {
    return (prop.title || []).map((t) => t.plain_text || '').join('').trim();
  }
  if (prop.type === 'rich_text') {
    return (prop.rich_text || []).map((t) => t.plain_text || '').join('').trim();
  }
  if (prop.type === 'select') {
    return (prop.select && prop.select.name ? prop.select.name : '').trim();
  }
  if (prop.type === 'formula' && prop.formula && prop.formula.type === 'string') {
    return (prop.formula.string || '').trim();
  }
  return '';
}

function readDate(prop) {
  if (!prop) return '';
  if (prop.type === 'date' && prop.date && prop.date.start) {
    return String(prop.date.start).slice(0, 10);
  }
  return readText(prop);
}

function normalizeUuid(raw) {
  const hex = String(raw || '').replace(/[^0-9a-fA-F]/g, '');
  if (hex.length !== 32) return String(raw || '').trim();
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

async function queryAllNotionRows(token, databaseId) {
  const rows = [];
  let cursor = undefined;
  let hasMore = true;

  while (hasMore) {
    const payload = { page_size: 100 };
    if (cursor) payload.start_cursor = cursor;

    const resp = await fetch(`https://api.notion.com/v1/databases/${databaseId}/query`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Notion-Version': NOTION_API_VERSION,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      let detail = `Notion API HTTP ${resp.status}`;
      try {
        const parsed = JSON.parse(errText);
        if (parsed && parsed.message) detail = parsed.message;
      } catch {
        // Keep HTTP status fallback
      }
      throw new Error(detail);
    }

    const data = await resp.json();
    for (const page of data.results || []) {
      if (!page || page.archived || page.in_trash) continue;
      const props = page.properties || {};

      const flightNumber = readText(pickProperty(props, FLIGHT_NUMBER_KEYS, 'title'));
      const departureRaw = readText(pickProperty(props, DEPARTURE_KEYS));
      const arrivalRaw = readText(pickProperty(props, ARRIVAL_KEYS));
      const date = readDate(pickProperty(props, DATE_KEYS, 'date'));
      const airlineRaw = readText(pickProperty(props, AIRLINE_KEYS));

      if (!flightNumber && !departureRaw && !arrivalRaw && !date) continue;

      rows.push({
        id: `notion-${String(page.id || '').replace(/-/g, '')}`,
        flightNumber,
        departureRaw,
        arrivalRaw,
        airlineRaw: airlineRaw || undefined,
        date,
      });
    }

    hasMore = Boolean(data.has_more && data.next_cursor);
    cursor = data.next_cursor;
  }

  return rows;
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }

    if (request.method !== 'GET') {
      return jsonResponse({ error: 'Method not allowed' }, 405, request, env);
    }

    if (!env.SYNC_KEY) {
      return jsonResponse({ error: 'Worker missing SYNC_KEY' }, 500, request, env);
    }

    const authHeader = request.headers.get('Authorization') || '';
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    const providedKey = match ? match[1].trim() : '';

    if (!providedKey || !(await timingSafeEqual(providedKey, String(env.SYNC_KEY).trim()))) {
      return jsonResponse({ error: 'Unauthorized' }, 401, request, env);
    }

    if (!env.NOTION_TOKEN || !env.NOTION_DATABASE_ID) {
      return jsonResponse(
        { error: 'Worker missing NOTION_TOKEN or NOTION_DATABASE_ID' },
        500,
        request,
        env
      );
    }

    try {
      const dbId = normalizeUuid(env.NOTION_DATABASE_ID);
      const rows = await queryAllNotionRows(String(env.NOTION_TOKEN).trim(), dbId);
      console.log(JSON.stringify({ event: 'notion_sync_ok', count: rows.length }));
      return jsonResponse(
        {
          syncedAt: new Date().toISOString(),
          count: rows.length,
          rows,
        },
        200,
        request,
        env
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to query Notion';
      console.error(JSON.stringify({ event: 'notion_sync_error', message }));
      return jsonResponse(
        { error: message },
        502,
        request,
        env
      );
    }
  },
};
