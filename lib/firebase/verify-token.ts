import { createPublicKey, verify, type JsonWebKey } from 'node:crypto';

const PROJECT_ID =
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
  process.env.GOOGLE_CLOUD_PROJECT ||
  'sentinel-tk';

const JWKS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

interface CachedJwks {
  keysByKid: Map<string, JsonWebKey>;
  expiresAtMs: number;
}

let cachedJwks: CachedJwks | null = null;

async function getFirebasePublicJwk(kid: string): Promise<JsonWebKey | null> {
  const now = Date.now();
  if (cachedJwks && cachedJwks.expiresAtMs > now) {
    const existing = cachedJwks.keysByKid.get(kid);
    if (existing) return existing;
  }

  const res = await fetch(JWKS_URL, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase JWKS (${res.status})`);
  }

  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;

  const data = (await res.json()) as { keys?: Array<JsonWebKey & { kid?: string }> };
  const map = new Map<string, JsonWebKey>();
  for (const key of data.keys || []) {
    if (key.kid) {
      map.set(key.kid, key);
    }
  }

  cachedJwks = {
    keysByKid: map,
    expiresAtMs: now + Math.max(60, maxAgeSec) * 1000,
  };

  return map.get(kid) || null;
}

function decodeBase64UrlJson<T>(segment: string): T {
  const json = Buffer.from(segment, 'base64url').toString('utf8');
  return JSON.parse(json) as T;
}

export async function verifyFirebaseIdToken(idToken: string): Promise<{ uid: string }> {
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed JWT');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerB64);
  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported JWT algorithm or missing kid');
  }

  const payload = decodeBase64UrlJson<{
    exp?: number;
    iat?: number;
    aud?: string;
    iss?: string;
    sub?: string;
    auth_time?: number;
  }>(payloadB64);

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Token expired');
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) {
    throw new Error('Token issued in the future');
  }
  if (payload.aud !== PROJECT_ID) {
    throw new Error('Invalid audience');
  }
  if (payload.iss !== `https://securetoken.google.com/${PROJECT_ID}`) {
    throw new Error('Invalid issuer');
  }
  if (typeof payload.sub !== 'string' || payload.sub.length === 0 || payload.sub.length > 128) {
    throw new Error('Invalid subject');
  }
  if (typeof payload.auth_time !== 'number' || payload.auth_time > nowSec + 300) {
    throw new Error('Invalid auth_time');
  }

  const jwk = await getFirebasePublicJwk(header.kid);
  if (!jwk) {
    throw new Error('Public key not found for kid');
  }

  const publicKey = createPublicKey({ key: jwk, format: 'jwk' });
  const isValid = verify(
    'RSA-SHA256',
    Buffer.from(`${headerB64}.${payloadB64}`, 'utf8'),
    publicKey,
    Buffer.from(signatureB64, 'base64url')
  );

  if (!isValid) {
    throw new Error('Invalid JWT signature');
  }

  return { uid: payload.sub };
}
