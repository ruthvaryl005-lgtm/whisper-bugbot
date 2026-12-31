import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'
const cfg = window.WHISPER_CONFIG || {}
const supabase = cfg.url && cfg.anonKey ? createClient(cfg.url, cfg.anonKey) : null
const $ = id => document.getElementById(id)
let token = null, poll = null
function message(id, text, kind = '') { const el = $(id); el.textContent = text; el.className = kind }
function showDashboard(user) { $('auth').classList.add('hidden'); $('dashboard').classList.remove('hidden'); $('account').textContent = user.email || 'Signed in' }
function showAuth() { $('dashboard').classList.add('hidden'); $('auth').classList.remove('hidden'); if (poll) clearInterval(poll) }
async function request(url, body) {
  const response = await fetch(url, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || 'Request failed')
  return data
}
async function refresh() {
  try {
    const status = await request('/api/whatsapp/status')
    $('statusText').textContent = (status.status || 'disconnected').replace('_', ' ')
    $('status').className = 'status ' + (status.status || '')
    if (status.phone_masked) $('phone').placeholder = status.phone_masked
    if (status.status === 'connected') { $('pairBox').classList.add('hidden'); message('msg', 'WhatsApp is connected.', 'success') }
  } catch (error) { message('msg', error.message, 'error') }
}
async function signedIn(session) {
  token = session.access_token; showDashboard(session.user); await refresh()
  if (poll) clearInterval(poll); poll = setInterval(refresh, 5000)
}
$('signup').onclick = async () => {
  if (!supabase) return message('authMsg', 'Dashboard authentication is not configured.', 'error')
  try {
    const { data, error } = await supabase.auth.signUp({ email: $('email').value.trim(), password: $('password').value })
    if (error) throw error
    if (data.session) await signedIn(data.session)
    else message('authMsg', 'Check your email for the confirmation link, then sign in.', 'success')
  } catch (error) { message('authMsg', error.message, 'error') }
}
$('signin').onclick = async () => {
  if (!supabase) return message('authMsg', 'Dashboard authentication is not configured.', 'error')
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email: $('email').value.trim(), password: $('password').value })
    if (error) throw error; await signedIn(data.session)
  } catch (error) { message('authMsg', error.message, 'error') }
}
$('signout').onclick = async () => { await supabase?.auth.signOut(); token = null; showAuth() }
$('connect').onclick = async () => {
  try {
    $('connect').disabled = true; message('msg', 'Requesting a pairing code…'); $('pairBox').classList.add('hidden')
    const result = await request('/api/whatsapp/connect', { phone: $('phone').value })
    if (result.pairingCode) {
      $('pairCode').textContent = result.pairingCode; $('pairBox').classList.remove('hidden')
      message('msg', 'Code generated. Enter it only in your own WhatsApp app.', 'success')
    } else message('msg', 'WhatsApp is already connected.', 'success')
    await refresh()
  } catch (error) { message('msg', error.message, 'error') }
  finally { $('connect').disabled = false }
}
$('disconnect').onclick = async () => {
  if (!confirm('Disconnect this WhatsApp device and remove its saved session from Whisper BugBot?')) return
  try { await request('/api/whatsapp/disconnect', {}); $('pairBox').classList.add('hidden'); message('msg', 'Device disconnected.', 'success'); await refresh() }
  catch (error) { message('msg', error.message, 'error') }
}
if (supabase) {
  const { data } = await supabase.auth.getSession()
  if (data.session) await signedIn(data.session)
  supabase.auth.onAuthStateChange((_event, session) => {
    if (session) signedIn(session)
    else { token = null; showAuth() }
  })
} else message('authMsg', 'Missing public Supabase configuration.', 'error')
