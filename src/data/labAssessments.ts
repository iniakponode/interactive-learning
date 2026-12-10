export interface LabTestCase {
  id: string;
  label: string;
  hidden?: boolean;
  weight: number;
  assertionCode: string; // JavaScript snippet executed with assert(cond, msg) in isolated scope
}

export interface WeeklyLabAssessment {
  week: number;
  title: string;
  prompt: string;
  starterCode: string;
  referenceSolution: string;
  hints: [string, string];
  testCases: LabTestCase[];
}

export const CSC817_LAB_ASSESSMENTS: Record<number, WeeklyLabAssessment> = {
  1: {
    week: 1,
    title: 'Graded Lab 1: End-to-End Packet RTT & Hop Latency Calculator',
    prompt:
      'Implement `estimateRttMs(distanceKm, hops, queueMsPerHop)` assuming fibre propagation speed of `200 km/ms`. Return total round-trip time `2 * (distanceKm / 200 + hops * queueMsPerHop)` rounded to 2 decimals. Throw an `Error` if any argument is negative.',
    starterCode: `function estimateRttMs(distanceKm, hops, queueMsPerHop) {
  // TODO: Throw Error if any argument is negative
  // TODO: Compute round-trip delay in ms rounded to 2 decimals
}
`,
    referenceSolution: `function estimateRttMs(distanceKm, hops, queueMsPerHop) {
  if (distanceKm < 0 || hops < 0 || queueMsPerHop < 0) {
    throw new Error('Negative network parameter');
  }
  const oneWay = distanceKm / 200 + hops * queueMsPerHop;
  return Number((2 * oneWay).toFixed(2));
}
`,
    hints: [
      'One-way delay is `distanceKm / 200 + hops * queueMsPerHop`; round-trip time (RTT) doubles it.',
      'Validate all three parameters for `< 0` first and use `Number((2 * oneWay).toFixed(2))`.',
    ],
    testCases: [
      { id: 't1', label: 'Calculates transcontinental fibre RTT accurately', weight: 40, assertionCode: 'assert(estimateRttMs(5000, 10, 1.5) === 80, "Expected 80ms");' },
      { id: 't2', label: 'Handles local campus hop with 0 queuing delay', weight: 30, assertionCode: 'assert(estimateRttMs(20, 2, 0) === 0.2, "Expected 0.2ms");' },
      { id: 't3', label: 'Hidden: rejects negative distance or hop counts', hidden: true, weight: 30, assertionCode: 'let threw = false; try { estimateRttMs(-10, 2, 1); } catch (e) { threw = true; } assert(threw, "Should throw on negative input");' },
    ],
  },
  2: {
    week: 2,
    title: 'Graded Lab 2: IPv4 CIDR Subnet Host Capacity Calculator',
    prompt:
      'Implement `cidrUsableHosts(prefixLength)` for an IPv4 CIDR prefix `0..32`. Return `0` for `/32`, `2` for `/31` (RFC 3021 point-to-point), and `Math.pow(2, 32 - prefixLength) - 2` for `/0../30`. Throw an `Error` if `prefixLength` is not an integer in `0..32`.',
    starterCode: `function cidrUsableHosts(prefixLength) {
  // TODO: Validate integer prefixLength in 0..32
  // TODO: Return usable IPv4 host addresses for the subnet
}
`,
    referenceSolution: `function cidrUsableHosts(prefixLength) {
  if (!Number.isInteger(prefixLength) || prefixLength < 0 || prefixLength > 32) {
    throw new Error('Invalid CIDR prefix');
  }
  if (prefixLength === 32) return 0;
  if (prefixLength === 31) return 2;
  return Math.pow(2, 32 - prefixLength) - 2;
}
`,
    hints: [
      'Check `Number.isInteger(prefixLength) && prefixLength >= 0 && prefixLength <= 32`.',
      'Subtract 2 (network + broadcast addresses) from `2 ** (32 - prefixLength)` for standard subnets `/0../30`.',
    ],
    testCases: [
      { id: 't1', label: 'Computes /24 (254) and /26 (62) usable hosts', weight: 40, assertionCode: 'assert(cidrUsableHosts(24) === 254 && cidrUsableHosts(26) === 62, "Incorrect host count");' },
      { id: 't2', label: 'Handles /31 point-to-point and /32 host route', weight: 30, assertionCode: 'assert(cidrUsableHosts(31) === 2 && cidrUsableHosts(32) === 0, "Edge prefix failed");' },
      { id: 't3', label: 'Hidden: rejects out-of-range prefix (>32 or negative)', hidden: true, weight: 30, assertionCode: 'let ok = false; try { cidrUsableHosts(33); } catch (e) { ok = true; } assert(ok && cidrUsableHosts(16) === 65534, "Validation failed");' },
    ],
  },
  3: {
    week: 3,
    title: 'Graded Lab 3: DNS Cache TTL & Record Lookup Resolver',
    prompt:
      'Implement `lookupDnsCache(cache, domain, nowSec)` where `cache` is an array of `{ domain, type, value, expiresAt }`. Return the `value` of the first non-expired (`expiresAt > nowSec`) matching record (case-insensitive domain), or `null` if missing/expired.',
    starterCode: `function lookupDnsCache(cache, domain, nowSec) {
  // TODO: Case-insensitively match domain with expiresAt > nowSec
  // TODO: Return record value or null on cache miss / expiry
}
`,
    referenceSolution: `function lookupDnsCache(cache, domain, nowSec) {
  const target = String(domain).toLowerCase();
  const hit = cache.find(
    (rec) => String(rec.domain).toLowerCase() === target && rec.expiresAt > nowSec
  );
  return hit ? hit.value : null;
}
`,
    hints: [
      'Normalize both `domain` and `rec.domain` with `.toLowerCase()` because DNS names are case-insensitive.',
      'A record is fresh strictly while `rec.expiresAt > nowSec`; return `null` on a miss.',
    ],
    testCases: [
      { id: 't1', label: 'Returns fresh cached A record (case-insensitive)', weight: 40, assertionCode: 'const c=[{domain:"Example.ORG",type:"A",value:"93.184.216.34",expiresAt:200}]; assert(lookupDnsCache(c, "example.org", 150) === "93.184.216.34", "Cache hit failed");' },
      { id: 't2', label: 'Returns null when TTL has expired (nowSec >= expiresAt)', weight: 30, assertionCode: 'const c=[{domain:"api.test",type:"A",value:"10.0.0.1",expiresAt:100}]; assert(lookupDnsCache(c, "api.test", 100) === null, "Expired record returned");' },
      { id: 't3', label: 'Hidden: skips expired entry and returns newer valid record', hidden: true, weight: 30, assertionCode: 'const c=[{domain:"a.io",type:"A",value:"1.1.1.1",expiresAt:50},{domain:"a.io",type:"A",value:"8.8.8.8",expiresAt:500}]; assert(lookupDnsCache(c, "A.IO", 100) === "8.8.8.8", "Did not skip stale entry");' },
    ],
  },
  4: {
    week: 4,
    title: 'Graded Lab 4: HTTP Request-Line & Header Parser',
    prompt:
      'Implement `parseHttpRequest(raw)` that parses a raw HTTP/1.1 request string (lines separated by `\\n` or `\\r\\n`) and returns `{ method, path, version, headers }` where all header names are lowercased and values trimmed.',
    starterCode: `function parseHttpRequest(raw) {
  // TODO: Parse request line "METHOD PATH VERSION" and lowercase header map
}
`,
    referenceSolution: `function parseHttpRequest(raw) {
  const lines = raw.trim().split(/\\r?\\n/);
  const [method, path, version] = lines[0].trim().split(/\\s+/);
  const headers = {};
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) break;
    const idx = line.indexOf(':');
    if (idx > 0) {
      const key = line.slice(0, idx).trim().toLowerCase();
      const val = line.slice(idx + 1).trim();
      headers[key] = val;
    }
  }
  return { method, path, version, headers };
}
`,
    hints: [
      'Split on `/\\r?\\n/` so both CRLF and LF line endings parse cleanly.',
      'Use `line.indexOf(":")` (not `split(":")`) so header values containing colons like `Host: localhost:8080` stay intact.',
    ],
    testCases: [
      { id: 't1', label: 'Extracts method, path, and HTTP version', weight: 35, assertionCode: 'const r = parseHttpRequest("GET /api/v1/books HTTP/1.1\\r\\nHost: example.com\\r\\nAccept: application/json"); assert(r.method === "GET" && r.path === "/api/v1/books" && r.version === "HTTP/1.1", "Request line mismatch");' },
      { id: 't2', label: 'Normalizes header keys to lowercase and trims values', weight: 35, assertionCode: 'const r = parseHttpRequest("POST /login HTTP/1.1\\nContent-Type:  application/json "); assert(r.headers["content-type"] === "application/json", "Header normalization failed");' },
      { id: 't3', label: 'Hidden: preserves colons inside header values (Host: localhost:3000)', hidden: true, weight: 30, assertionCode: 'const r = parseHttpRequest("GET / HTTP/1.1\\nHost: localhost:3000\\nCache-Control: max-age=60"); assert(r.headers["host"] === "localhost:3000" && r.headers["cache-control"] === "max-age=60", "Colon in header value broken");' },
    ],
  },
  5: {
    week: 5,
    title: 'Graded Lab 5: Semantic HTML & WCAG Accessibility Auditor',
    prompt:
      'Implement `auditMarkup(html)` that inspects an HTML string and returns `{ hasMain, hasH1, missingAltCount, accessible }` where `accessible` is `true` iff `hasMain && hasH1 && missingAltCount === 0` (every `<img ...>` tag has a non-empty `alt="..."` attribute).',
    starterCode: `function auditMarkup(html) {
  // TODO: Detect <main>, <h1>, and count <img> tags missing a non-empty alt attribute
  // Return { hasMain, hasH1, missingAltCount, accessible }
}
`,
    referenceSolution: `function auditMarkup(html) {
  const hasMain = /<main\\b[^>]*>/i.test(html);
  const hasH1 = /<h1\\b[^>]*>/i.test(html);
  const imgs = html.match(/<img\\b[^>]*>/gi) || [];
  let missingAltCount = 0;
  for (const tag of imgs) {
    if (!/\\balt\\s*=\\s*["'][^"']+["']/i.test(tag)) {
      missingAltCount++;
    }
  }
  return {
    hasMain,
    hasH1,
    missingAltCount,
    accessible: hasMain && hasH1 && missingAltCount === 0,
  };
}
`,
    hints: [
      'Use case-insensitive regexes `/<main\\b[^>]*>/i` and `/<h1\\b[^>]*>/i` to check landmarks and heading.',
      'Find all `<img ...>` tags with `html.match(/<img\\b[^>]*>/gi) || []` and verify each has `alt="..."` with non-empty text.',
    ],
    testCases: [
      { id: 't1', label: 'Passes accessible page with <main>, <h1>, and alt text', weight: 40, assertionCode: 'const r = auditMarkup("<main><h1>Welcome</h1><img src=\\"a.png\\" alt=\\"Campus map\\"></main>"); assert(r.hasMain && r.hasH1 && r.missingAltCount === 0 && r.accessible === true, "Should pass");' },
      { id: 't2', label: 'Counts <img> tags missing alt attributes', weight: 30, assertionCode: 'const r = auditMarkup("<main><h1>Gallery</h1><img src=\\"1.jpg\\"><img src=\\"2.jpg\\" alt=\\"\\"></main>"); assert(r.missingAltCount === 2 && r.accessible === false, "Should flag 2 images");' },
      { id: 't3', label: 'Hidden: fails when <main> landmark is missing', hidden: true, weight: 30, assertionCode: 'const r = auditMarkup("<div><h1>Title</h1></div>"); assert(r.hasMain === false && r.hasH1 === true && r.accessible === false, "Missing main not caught");' },
    ],
  },
  6: {
    week: 6,
    title: 'Graded Lab 6: Responsive Breakpoint & Srcset Image Selector',
    prompt:
      'Implement `pickResponsiveVariant(variants, targetWidth)` where `variants` is an array of `{ url, width }`. Select the smallest variant with `width >= targetWidth` to save bandwidth; if none is large enough, return the largest available variant’s `url`. Return `null` if `variants` is empty.',
    starterCode: `function pickResponsiveVariant(variants, targetWidth) {
  // TODO: Return url of smallest variant with width >= targetWidth (or largest if none qualifies)
}
`,
    referenceSolution: `function pickResponsiveVariant(variants, targetWidth) {
  if (!variants || variants.length === 0) return null;
  const sorted = [...variants].sort((a, b) => a.width - b.width);
  const match = sorted.find((v) => v.width >= targetWidth);
  return (match || sorted[sorted.length - 1]).url;
}
`,
    hints: [
      'Copy and sort `variants` ascending by `width` without mutating the caller’s array.',
      'Use `.find(v => v.width >= targetWidth)` and fall back to the last element `sorted[sorted.length - 1]`.',
    ],
    testCases: [
      { id: 't1', label: 'Picks smallest sufficient image for mobile viewport', weight: 40, assertionCode: 'const vs=[{url:"lg.webp",width:1200},{url:"sm.webp",width:480},{url:"md.webp",width:800}]; assert(pickResponsiveVariant(vs, 400) === "sm.webp" && pickResponsiveVariant(vs, 600) === "md.webp", "Wrong variant");' },
      { id: 't2', label: 'Falls back to largest variant on 4K display', weight: 30, assertionCode: 'const vs=[{url:"sm.webp",width:480},{url:"lg.webp",width:1200}]; assert(pickResponsiveVariant(vs, 2560) === "lg.webp", "Fallback failed");' },
      { id: 't3', label: 'Hidden: handles empty array & does not mutate input order', hidden: true, weight: 30, assertionCode: 'const vs=[{url:"b",width:800},{url:"a",width:320}]; assert(pickResponsiveVariant([], 500) === null && pickResponsiveVariant(vs, 320) === "a" && vs[0].url === "b", "Mutation or empty check failed");' },
    ],
  },
  7: {
    week: 7,
    title: 'Graded Lab 7: Client-Side Searchable Catalogue Filter',
    prompt:
      'Implement `filterCatalogue(items, query, maxPrice)` where each item is `{ title, category, price }`. Return matching items whose `title` or `category` includes `query` (case-insensitive, trimmed) AND `price <= maxPrice`, sorted ascending by `price`.',
    starterCode: `function filterCatalogue(items, query, maxPrice) {
  // TODO: Filter by case-insensitive query in title/category and price <= maxPrice
  // TODO: Sort results ascending by price without mutating items
}
`,
    referenceSolution: `function filterCatalogue(items, query, maxPrice) {
  const q = String(query || '').trim().toLowerCase();
  return items
    .filter((item) => {
      const hay = (item.title + ' ' + item.category).toLowerCase();
      return (!q || hay.includes(q)) && item.price <= maxPrice;
    })
    .sort((a, b) => a.price - b.price);
}
`,
    hints: [
      'Chain `.filter(...)` and `.sort((a, b) => a.price - b.price)` so the original `items` array is never mutated.',
      'Normalize `query` with `String(query || "").trim().toLowerCase()`.',
    ],
    testCases: [
      { id: 't1', label: 'Filters by query + price cap and sorts ascending', weight: 40, assertionCode: 'const items=[{title:"Web Security",category:"CS",price:50},{title:"Web Perf",category:"CS",price:20},{title:"History",category:"Arts",price:10}]; const res=filterCatalogue(items,"web",40); assert(res.length===1 && res[0].title==="Web Perf", "Filter mismatch");' },
      { id: 't2', label: 'Empty query returns all affordable items sorted by price', weight: 30, assertionCode: 'const items=[{title:"B",category:"X",price:30},{title:"A",category:"X",price:10}]; const res=filterCatalogue(items,"  ",50); assert(res.map(x=>x.title).join(",")==="A,B", "Sort failed");' },
      { id: 't3', label: 'Hidden: matches category case-insensitively', hidden: true, weight: 30, assertionCode: 'const items=[{title:"Nginx Guide",category:"DevOps",price:25}]; assert(filterCatalogue(items,"devops",25).length===1, "Category match failed");' },
    ],
  },
  8: {
    week: 8,
    title: 'Graded Lab 8: Server-Side Payload Validator (Never Trust Client)',
    prompt:
      'Implement `validateUserPayload(body)` returning `{ ok, errors }`. Enforce: `username` string length 3..20 (alphanumeric + underscore only), `email` contains `@` and `.`, and `password` length >= 8. Collect descriptive error strings in `errors`; `ok` is `errors.length === 0`.',
    starterCode: `function validateUserPayload(body) {
  // TODO: Validate username, email, password on the server side
  // Return { ok: errors.length === 0, errors }
}
`,
    referenceSolution: `function validateUserPayload(body) {
  const errors = [];
  const u = typeof body?.username === 'string' ? body.username : '';
  const e = typeof body?.email === 'string' ? body.email : '';
  const p = typeof body?.password === 'string' ? body.password : '';
  if (!/^[A-Za-z0-9_]{3,20}$/.test(u)) errors.push('Invalid username');
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(e)) errors.push('Invalid email');
  if (p.length < 8) errors.push('Password too short');
  return { ok: errors.length === 0, errors };
}
`,
    hints: [
      'Use regex `/^[A-Za-z0-9_]{3,20}$/` for username and `/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/` for email.',
      'Defend against missing fields using `typeof body?.field === "string"`.',
    ],
    testCases: [
      { id: 't1', label: 'Accepts valid registration payload', weight: 35, assertionCode: 'const r=validateUserPayload({username:"ada_01",email:"ada@example.org",password:"s3curePass!"}); assert(r.ok===true && r.errors.length===0, "Valid payload rejected");' },
      { id: 't2', label: 'Collects all errors for invalid fields', weight: 35, assertionCode: 'const r=validateUserPayload({username:"a!",email:"bad-email",password:"123"}); assert(r.ok===false && r.errors.length===3, "Expected 3 errors");' },
      { id: 't3', label: 'Hidden: handles empty object safely without throwing', hidden: true, weight: 30, assertionCode: 'const r=validateUserPayload({}); assert(r.ok===false && r.errors.length===3, "Empty payload failed");' },
    ],
  },
  9: {
    week: 9,
    title: 'Graded Lab 9: Parameterized SQL Query Builder (Prevent SQLi)',
    prompt:
      'Implement `buildSafeFilterQuery(table, filters)` where `table` must be in allow-list `["users", "courses", "enrollments"]` (throw `Error` otherwise) and `filters` is a plain object `{ col: val }` (keys must match `/^[a-z_]+$/`). Return `{ sql, params }` using `?` placeholders sorted by key name.',
    starterCode: `function buildSafeFilterQuery(table, filters) {
  // TODO: Validate table against allow-list ["users", "courses", "enrollments"]
  // TODO: Build "SELECT * FROM <table> WHERE col1 = ? AND col2 = ?" with params array
}
`,
    referenceSolution: `function buildSafeFilterQuery(table, filters) {
  const allowed = ['users', 'courses', 'enrollments'];
  if (!allowed.includes(table)) throw new Error('Disallowed table');
  const keys = Object.keys(filters || {}).sort();
  for (const k of keys) {
    if (!/^[a-z_]+$/.test(k)) throw new Error('Invalid column name');
  }
  if (keys.length === 0) {
    return { sql: 'SELECT * FROM ' + table, params: [] };
  }
  const where = keys.map((k) => k + ' = ?').join(' AND ');
  const params = keys.map((k) => filters[k]);
  return { sql: 'SELECT * FROM ' + table + ' WHERE ' + where, params };
}
`,
    hints: [
      'Never interpolate values into SQL strings—always emit `col = ?` and push values into `params`.',
      'Sort keys with `Object.keys(filters || {}).sort()` and validate each key with `/^[a-z_]+$/`.',
    ],
    testCases: [
      { id: 't1', label: 'Produces parameterized SQL with ? placeholders and params', weight: 40, assertionCode: 'const q=buildSafeFilterQuery("users",{role:"student",email:"a@b.c"}); assert(q.sql==="SELECT * FROM users WHERE email = ? AND role = ?" && q.params[0]==="a@b.c" && q.params[1]==="student", "SQL mismatch");' },
      { id: 't2', label: 'Safely binds SQLi payload as a parameter, not raw SQL', weight: 30, assertionCode: 'const q=buildSafeFilterQuery("users",{username:"admin\' OR 1=1 --"}); assert(q.sql==="SELECT * FROM users WHERE username = ?" && q.params[0]==="admin\' OR 1=1 --", "SQLi not parameterized");' },
      { id: 't3', label: 'Hidden: blocks disallowed table and injected column names', hidden: true, weight: 30, assertionCode: 'let t1=false, t2=false; try { buildSafeFilterQuery("users; DROP TABLE users", {}); } catch(e){ t1=true; } try { buildSafeFilterQuery("users", {"id; --": 1}); } catch(e){ t2=true; } assert(t1 && t2, "Injection not blocked");' },
    ],
  },
  10: {
    week: 10,
    title: 'Graded Lab 10: REST API Paginator & Metadata Envelope',
    prompt:
      'Implement `paginateCollection(items, page, limit)` (1-indexed `page >= 1`, `limit >= 1`, throw `Error` otherwise). Return `{ data, page, limit, total, totalPages, hasNext }` slicing the requested page cleanly.',
    starterCode: `function paginateCollection(items, page, limit) {
  // TODO: Validate page >= 1 and limit >= 1
  // TODO: Return { data, page, limit, total, totalPages, hasNext }
}
`,
    referenceSolution: `function paginateCollection(items, page, limit) {
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1) {
    throw new Error('Invalid pagination parameters');
  }
  const total = items.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const data = items.slice(start, start + limit);
  return {
    data,
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
  };
}
`,
    hints: [
      'Calculate `start = (page - 1) * limit` and slice `items.slice(start, start + limit)`.',
      '`totalPages = Math.ceil(items.length / limit)` and `hasNext = page < totalPages`.',
    ],
    testCases: [
      { id: 't1', label: 'Returns exact slice and pagination metadata for page 2', weight: 40, assertionCode: 'const r=paginateCollection([1,2,3,4,5], 2, 2); assert(r.data.join(",")==="3,4" && r.total===5 && r.totalPages===3 && r.hasNext===true, "Page 2 failed");' },
      { id: 't2', label: 'Sets hasNext=false on final page', weight: 30, assertionCode: 'const r=paginateCollection([1,2,3,4,5], 3, 2); assert(r.data.join(",")==="5" && r.hasNext===false, "Last page failed");' },
      { id: 't3', label: 'Hidden: handles empty list & rejects page=0', hidden: true, weight: 30, assertionCode: 'const empty=paginateCollection([], 1, 10); let threw=false; try { paginateCollection([1], 0, 5); } catch(e){ threw=true; } assert(empty.totalPages===0 && empty.hasNext===false && threw, "Boundary failed");' },
    ],
  },
  11: {
    week: 11,
    title: 'Graded Lab 11: Reverse Proxy Health-Aware Upstream Selector',
    prompt:
      'Implement `selectUpstream(servers)` where each server is `{ id, healthy, activeConns }`. Filter to `healthy === true`, then return the `id` with the fewest `activeConns` (tie-break alphabetically by `id`). Return `null` if no healthy server exists.',
    starterCode: `function selectUpstream(servers) {
  // TODO: Pick healthy server with fewest activeConns (tie-break by id), or null
}
`,
    referenceSolution: `function selectUpstream(servers) {
  const healthy = servers.filter((s) => s.healthy === true);
  if (healthy.length === 0) return null;
  healthy.sort((a, b) => a.activeConns - b.activeConns || a.id.localeCompare(b.id));
  return healthy[0].id;
}
`,
    hints: [
      'Filter `servers.filter(s => s.healthy === true)` first so unhealthy backends receive zero traffic.',
      'Sort by `a.activeConns - b.activeConns || a.id.localeCompare(b.id)` (least-connections load balancing).',
    ],
    testCases: [
      { id: 't1', label: 'Routes to healthy backend with fewest active connections', weight: 40, assertionCode: 'const s=[{id:"app1",healthy:true,activeConns:12},{id:"app2",healthy:true,activeConns:4},{id:"app3",healthy:false,activeConns:0}]; assert(selectUpstream(s)==="app2", "Routing failed");' },
      { id: 't2', label: 'Breaks connection ties alphabetically by server id', weight: 30, assertionCode: 'const s=[{id:"srv-b",healthy:true,activeConns:5},{id:"srv-a",healthy:true,activeConns:5}]; assert(selectUpstream(s)==="srv-a", "Tie-break failed");' },
      { id: 't3', label: 'Hidden: returns null when all backends fail health checks', hidden: true, weight: 30, assertionCode: 'assert(selectUpstream([{id:"s1",healthy:false,activeConns:0}]) === null, "Expected null");' },
    ],
  },
  12: {
    week: 12,
    title: 'Graded Lab 12: XSS Output Escaper & Security Header Audit',
    prompt:
      'Implement `escapeHtml(str)` replacing `&`, `<`, `>`, `"`, `\'` with their HTML entities, and `auditSecurityHeaders(headers)` returning an array of missing required headers from `["content-security-policy", "strict-transport-security", "x-content-type-options"]` (case-insensitive lookup).',
    starterCode: `function escapeHtml(str) {
  // TODO: Escape &, <, >, ", ' to HTML entities to neutralize reflected XSS
}

function auditSecurityHeaders(headers) {
  // TODO: Return missing required security headers (lowercased)
}
`,
    referenceSolution: `function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function auditSecurityHeaders(headers) {
  const present = new Set(Object.keys(headers || {}).map((k) => k.toLowerCase()));
  const required = [
    'content-security-policy',
    'strict-transport-security',
    'x-content-type-options',
  ];
  return required.filter((h) => !present.has(h));
}
`,
    hints: [
      'Always escape `&` FIRST so you do not double-escape `&lt;` into `&amp;lt;`.',
      'Lowercase all header keys into a `Set` before checking the 3 required security headers.',
    ],
    testCases: [
      { id: 't1', label: 'Neutralizes <script> XSS payload via HTML escaping', weight: 40, assertionCode: 'assert(escapeHtml("<script>alert(\\"x\\")</script>") === "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;", "XSS escape failed");' },
      { id: 't2', label: 'Identifies missing security headers case-insensitively', weight: 30, assertionCode: 'const miss=auditSecurityHeaders({"Content-Security-Policy":"default-src \'self\'"}); assert(miss.length===2 && miss.includes("strict-transport-security") && miss.includes("x-content-type-options"), "Header audit failed");' },
      { id: 't3', label: 'Hidden: escapes ampersand & single quote cleanly', hidden: true, weight: 30, assertionCode: 'assert(escapeHtml("A & \'B\'") === "A &amp; &#39;B&#39;" && auditSecurityHeaders({"Content-Security-Policy":"x","Strict-Transport-Security":"y","X-Content-Type-Options":"nosniff"}).length===0, "Hidden check failed");' },
    ],
  },
  13: {
    week: 13,
    title: 'Graded Lab 13: Latency Percentile Calculator (p50 & p95)',
    prompt:
      'Implement `latencyPercentiles(samplesMs)` that computes nearest-rank `p50` and `p95` from a non-empty array of latency measurements (`index = Math.ceil((p/100) * n) - 1` on a sorted copy) plus `mean` rounded to 2 decimals. Return `{ p50, p95, mean }`.',
    starterCode: `function latencyPercentiles(samplesMs) {
  // TODO: Sort a copy ascending and return { p50, p95, mean } (throw Error if empty)
}
`,
    referenceSolution: `function latencyPercentiles(samplesMs) {
  if (!samplesMs || samplesMs.length === 0) throw new Error('Empty samples');
  const sorted = [...samplesMs].sort((a, b) => a - b);
  const n = sorted.length;
  const p50 = sorted[Math.ceil(0.5 * n) - 1];
  const p95 = sorted[Math.ceil(0.95 * n) - 1];
  const mean = Number((sorted.reduce((s, v) => s + v, 0) / n).toFixed(2));
  return { p50, p95, mean };
}
`,
    hints: [
      'Always pass comparator `(a, b) => a - b` to `.sort()` in JavaScript (default sort is lexicographic!).',
      'Nearest-rank index for percentile `p` is `Math.ceil((p / 100) * n) - 1`.',
    ],
    testCases: [
      { id: 't1', label: 'Computes p50, p95, and mean on 20 latency samples', weight: 40, assertionCode: 'const s=[10,12,15,14,11,13,16,18,17,19,20,22,25,24,21,23,26,28,30,250]; const r=latencyPercentiles(s); assert(r.p50===19 && r.p95===30 && r.mean===30.7, "Percentile mismatch");' },
      { id: 't2', label: 'Does not mutate original sample array', weight: 30, assertionCode: 'const orig=[100, 10, 50]; const r=latencyPercentiles(orig); assert(orig[0]===100 && r.p50===50, "Mutated input");' },
      { id: 't3', label: 'Hidden: throws on empty array & handles single sample', hidden: true, weight: 30, assertionCode: 'let ok=false; try { latencyPercentiles([]); } catch(e){ ok=true; } const one=latencyPercentiles([42]); assert(ok && one.p50===42 && one.p95===42 && one.mean===42, "Edge case failed");' },
    ],
  },
  14: {
    week: 14,
    title: 'Graded Lab 14: Capstone Release Gate & SLA Verifier',
    prompt:
      'Implement `evaluateReleaseGate(report)` where `report` has `{ p95Ms, errorRatePct, missingHeaders, accessibilityPass }`. Return `{ approved, blockers }` approving only when `p95Ms <= 200`, `errorRatePct < 1`, `missingHeaders.length === 0`, and `accessibilityPass === true`.',
    starterCode: `function evaluateReleaseGate(report) {
  // TODO: Check all 4 SLA/security/a11y gates and return { approved, blockers }
}
`,
    referenceSolution: `function evaluateReleaseGate(report) {
  const blockers = [];
  if (report.p95Ms > 200) blockers.push('p95 latency exceeds 200ms');
  if (report.errorRatePct >= 1) blockers.push('Error rate >= 1%');
  if ((report.missingHeaders || []).length > 0) blockers.push('Missing security headers');
  if (!report.accessibilityPass) blockers.push('Accessibility check failed');
  return { approved: blockers.length === 0, blockers };
}
`,
    hints: [
      'Check each of the 4 release criteria independently and push a blocker message for every failure.',
      'Return `{ approved: blockers.length === 0, blockers }`.',
    ],
    testCases: [
      { id: 't1', label: 'Approves production-ready capstone release', weight: 40, assertionCode: 'const r=evaluateReleaseGate({p95Ms:120,errorRatePct:0.2,missingHeaders:[],accessibilityPass:true}); assert(r.approved===true && r.blockers.length===0, "Should approve");' },
      { id: 't2', label: 'Blocks release with multiple failing gates', weight: 30, assertionCode: 'const r=evaluateReleaseGate({p95Ms:350,errorRatePct:1.5,missingHeaders:["csp"],accessibilityPass:false}); assert(r.approved===false && r.blockers.length===4, "Expected 4 blockers");' },
      { id: 't3', label: 'Hidden: boundary check (p95=200 passes, errorRate=1.0 fails)', hidden: true, weight: 30, assertionCode: 'const r=evaluateReleaseGate({p95Ms:200,errorRatePct:1.0,missingHeaders:[],accessibilityPass:true}); assert(r.approved===false && r.blockers.length===1, "Boundary check failed");' },
    ],
  },
};
