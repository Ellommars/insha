/* Email accounts through Supabase. Does nothing until config.js is filled in. */
const Account = (() => {
  const on = /^https:\/\/[\w-]+\.supabase\.co$/.test(CONFIG.url) && !!CONFIG.key && !/secret/i.test(CONFIG.key), K = 'insha-session';
  let s = null; try { s = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {}
  if (!on) s = null;
  const keep = v => { s = v; try { v ? localStorage.setItem(K, JSON.stringify(v)) : localStorage.removeItem(K); } catch (e) {} };
  const SAY = { invalid_credentials: 'That email and password do not match.', email_not_confirmed: 'Open the email we sent you and press the link first.', user_already_exists: 'That email already has an account. Sign in instead.', email_exists: 'That email already has an account. Sign in instead.', weak_password: 'Choose a longer password that is harder to guess.', over_email_send_rate_limit: 'Too many emails were sent. Wait a few minutes and try again.', over_request_rate_limit: 'Too many tries. Wait a few minutes and try again.', email_address_invalid: 'Check the email address.', same_password: 'Choose a password you have not used before.' };
  async function call(path, method, body, auth, extra) {
    let r; try { r = await fetch(CONFIG.url + path, { method, headers: { apikey: CONFIG.key, 'Content-Type': 'application/json', ...(auth ? { Authorization: 'Bearer ' + await token() } : {}), ...extra }, body: body ? JSON.stringify(body) : undefined }); } catch (e) { throw e.say ? e : { say: 'No connection. Your work is still saved on this device.', offline: true }; }
    const j = await r.json().catch(() => null); if (!r.ok) throw { status: r.status, say: SAY[j?.error_code || j?.code] || 'Something went wrong. Try again in a moment.' }; return j;
  }
  const set = j => keep({ at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, id: j.user.id, email: j.user.email });
  let going = null;
  async function token() {
    if (!s) throw { say: 'Sign in again.' }; if (s.exp - Date.now() > 60000) return s.at;
    going ||= call('/auth/v1/token?grant_type=refresh_token', 'POST', { refresh_token: s.rt }).then(set).finally(() => going = null);
    try { await going; } catch (e) { if (e.status) { keep(null); throw { say: 'You were signed out. Sign in again.', out: true }; } throw e; } return s.at;
  }
  const home = () => location.href.split('#')[0];
  return {
    on, get user() { return s && { id: s.id, email: s.email }; },
    async signUp(email, password) { const j = await call('/auth/v1/signup?redirect_to=' + encodeURIComponent(home()), 'POST', { email, password }); if (j.access_token) { set(j); return 'in'; } return 'mail'; },
    async signIn(email, password) { set(await call('/auth/v1/token?grant_type=password', 'POST', { email, password })); },
    async signOut() { try { await call('/auth/v1/logout?scope=local', 'POST', null, true); } catch (e) {} keep(null); },
    recover: email => call('/auth/v1/recover?redirect_to=' + encodeURIComponent(home()), 'POST', { email }),
    newPassword: password => call('/auth/v1/user', 'PUT', { password }, true),
    /* the link in an email comes back with the session after the # */
    async fromLink(h) { const q = new URLSearchParams(h); if (!on || !q.get('access_token')) return null; keep({ at: q.get('access_token'), rt: q.get('refresh_token'), exp: Date.now() + (+q.get('expires_in') || 3600) * 1000 }); try { const u = await call('/auth/v1/user', 'GET', null, true); keep({ ...s, id: u.id, email: u.email }); return q.get('type') || 'signup'; } catch (e) { keep(null); throw e; } },
    async ask(messages) { let r; try { r = await fetch(CONFIG.url + '/functions/v1/ask', { method: 'POST', headers: { apikey: CONFIG.key, Authorization: 'Bearer ' + await token(), 'Content-Type': 'application/json' }, body: JSON.stringify({ messages }) }); } catch (e) { throw { say: e.say || 'No connection right now.' }; } const j = await r.json().catch(() => ({})); if (!r.ok) throw { say: r.status === 429 ? 'You have used today’s AI questions.' : r.status === 401 ? 'Sign in again to use the AI.' : 'The AI is not answering right now.' }; return String(j.text || '').slice(0, 4000); },
    async pull() { const j = await call('/rest/v1/books?select=data,updated_at&user_id=eq.' + s.id, 'GET', null, true); return j[0] || null; },
    async push(data) { const j = await call('/rest/v1/books?on_conflict=user_id&select=updated_at', 'POST', { user_id: s.id, data }, true, { Prefer: 'resolution=merge-duplicates,return=representation' }); return j[0].updated_at; }
  };
})();
