/* MedLagh · porte d'accès Cloudflare Pages (gratuit)
   - POST /__auth  : reçoit le jeton Firebase de l'étudiant, vérifie son abonnement dans la base,
                     puis pose un cookie signé valable 1 heure (lien temporaire signé).
   - /mod/*, /of2/*, /cours/*, *.x : servis seulement si le cookie est valide ET donne accès au module.
   Variables à définir dans Cloudflare : SECRET (longue chaîne aléatoire). Facultatif : RTDB. */
const RTDB_DEF = 'https://annales-ste-default-rtdb.europe-west1.firebasedatabase.app';
const OWNER = 'eR8YPv48CZMKWCBbGBXsU8WV9c33';
const YEAR = { gygy: 5, pedia: 5, ste: 6, sys: 6 };          // module -> année (à compléter quand on ajoute des modules)
const TTL = 3600;                                               // durée d'un lien signé : 1 heure

const enc = new TextEncoder();
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function hmac(secret, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}
function payloadOf(jwt) {
  try { return JSON.parse(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch (e) { return null; }
}
/* modules ouverts pour ce compte : abonnement par année (exp/<année>), essai (trial/<module>), anciens accès */
function modulesOf(uid, u, now) {
  if (uid === OWNER) return Object.keys(YEAR);
  if (!u || u.blocked) return [];
  const out = [], num = v => typeof v === 'number';
  for (const [m, y] of Object.entries(YEAR)) {
    const exp = u.exp && u.exp[y], tr = u.trial && u.trial[m];
    if ((num(exp) && exp > now) || (num(tr) && tr > now)) { out.push(m); continue; }
    const legacy = (u.acc && u.acc[y] === true) || (u.mods && u.mods[m] === true);
    if (legacy && !num(exp) && !num(tr)) out.push(m);
  }
  return out;
}
function moduleOfPath(p) {
  let m = p.match(/^\/mod\/([a-z0-9]+)(?:\/|\.enc$)/); if (m) return m[1];
  if (/^\/(of2|cours)\//.test(p) || /^\/(oimg2|tmpimg)\.json\.x$/.test(p)) return 'ste';   // anciens dossiers de Médecine du travail
  return null;
}
function cookieVal(req, name) {
  const c = req.headers.get('Cookie') || ''; const m = c.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)')); return m ? m[1] : null;
}
async function readPass(req, env) {
  const v = cookieVal(req, 'ml_pass'); if (!v) return null;
  const [body, sig] = v.split('.'); if (!body || !sig) return null;
  if (await hmac(env.SECRET, body) !== sig) return null;
  const [uid, mods, exp] = atob(body.replace(/-/g, '+').replace(/_/g, '/')).split('|');
  if (+exp * 1000 < Date.now()) return null;
  return { uid, mods: mods ? mods.split(',') : [] };
}
const json = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...h } });

export async function onRequest(ctx) {
  const { request: req, env, next } = ctx;
  const url = new URL(req.url), p = decodeURIComponent(url.pathname);
  if (!env.SECRET) return new Response('Configuration manquante (SECRET)', { status: 500 });

  if (p === '/__auth') {
    if (req.method === 'DELETE') return json({ ok: true }, 200, { 'Set-Cookie': 'ml_pass=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax' });
    if (req.method !== 'POST') return json({ error: 'méthode' }, 405);
    const tok = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const pl = payloadOf(tok); const uid = pl && (pl.user_id || pl.sub);
    if (!uid) return json({ error: 'jeton absent' }, 401);
    /* la base Firebase vérifie elle-même le jeton : un faux jeton est refusé */
    const r = await fetch(`${env.RTDB || RTDB_DEF}/users/${encodeURIComponent(uid)}.json?auth=${encodeURIComponent(tok)}`);
    if (!r.ok) return json({ error: 'jeton refusé' }, 401);
    const now = Date.now(), u = await r.json(), mods = modulesOf(uid, u, now);
    /* le lien ne dure jamais plus que l'abonnement */
    let until = Math.floor(now / 1000) + TTL;
    for (const m of mods) { const e = u && ((u.exp && u.exp[YEAR[m]]) || (u.trial && u.trial[m])); if (typeof e === 'number') until = Math.min(until, Math.max(Math.floor(e / 1000), Math.floor(now / 1000) + 60)); }
    const body = b64u(enc.encode(`${uid}|${mods.join(',')}|${until}`)), sig = await hmac(env.SECRET, body);
    return json({ ok: true, mods, until }, 200, { 'Set-Cookie': `ml_pass=${body}.${sig}; Path=/; Max-Age=${until - Math.floor(now / 1000)}; Secure; HttpOnly; SameSite=Lax` });
  }

  const mod = moduleOfPath(p);
  if (!mod) return next();
  const pass = await readPass(req, env);
  if (!pass) return new Response('Connexion requise', { status: 401, headers: { 'Cache-Control': 'no-store' } });
  if (!pass.mods.includes(mod)) return new Response('Accès réservé aux abonnés', { status: 403, headers: { 'Cache-Control': 'no-store' } });
  const res = await next();
  const out = new Response(res.body, res);
  out.headers.set('Cache-Control', 'private, max-age=3600');
  return out;
}
