import { isIP } from 'node:net';

// The client address behind the reverse proxy (spec section 20: Caddy is the only
// way in). x-forwarded-for is a list: each proxy appends the address it saw. The
// first entry is whatever the client sent, so it is never trusted on its own.
//
// Rule, the same as Better Auth's (advanced.ipAddress.trustedProxies):
//  - no trusted proxies configured: only a single entry is an address; a chain is
//    ambiguous and yields null;
//  - otherwise walk from the right, skipping trusted proxies; the first untrusted
//    entry is the client, as the nearest untrusted hop recorded it.
// Entries are IPv4 addresses, IPv4 CIDR ranges, or exact IPv6 addresses.

type Range = { kind: 'v4'; base: number; mask: number } | { kind: 'exact'; address: string };

function ipv4ToInt(address: string): number {
  return address.split('.').reduce((acc, octet) => (acc << 8) + Number(octet), 0) >>> 0;
}

function parseRange(entry: string): Range | null {
  const [address, prefixText, ...extra] = entry.split('/');
  if (extra.length > 0 || !address) return null;
  if (isIP(address) === 4) {
    const prefix = prefixText === undefined ? 32 : Number(prefixText);
    if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    return { kind: 'v4', base: (ipv4ToInt(address) & mask) >>> 0, mask };
  }
  if (isIP(address) === 6 && prefixText === undefined) return { kind: 'exact', address: address.toLowerCase() };
  return null;
}

function inRange(address: string, range: Range): boolean {
  if (range.kind === 'exact') return address.toLowerCase() === range.address;
  return isIP(address) === 4 && (ipv4ToInt(address) & range.mask) >>> 0 === range.base;
}

// Reads TRUSTED_PROXIES. A typo must fail loudly: an entry that silently dropped out
// would make the real proxy look like the client.
export function parseTrustedProxies(value: string | undefined): string[] {
  const entries = (value ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  for (const entry of entries) {
    if (!parseRange(entry)) {
      throw new Error(`TRUSTED_PROXIES: "${entry}" is not an IP address or an IPv4 CIDR range.`);
    }
  }
  return entries;
}

export function trustedProxies(): string[] {
  return parseTrustedProxies(process.env.TRUSTED_PROXIES);
}

// The client address from an x-forwarded-for value, or null when it cannot be told.
export function clientIp(forwardedFor: string | null | undefined, trusted: string[]): string | null {
  const hops = (forwardedFor ?? '')
    .split(',')
    .map((hop) => hop.trim())
    .filter(Boolean);
  if (hops.length === 0) return null;

  if (trusted.length === 0) {
    return hops.length === 1 && isIP(hops[0]) ? hops[0] : null;
  }

  const ranges = trusted.map((entry) => parseRange(entry)).filter((r): r is Range => r !== null);
  for (let i = hops.length - 1; i >= 0; i -= 1) {
    const hop = hops[i];
    if (!isIP(hop)) return null;
    if (ranges.some((range) => inRange(hop, range))) continue;
    return hop;
  }
  return null;
}
