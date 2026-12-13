const CATEGORIES = {
  income: ["Salary","Freelance","Gift","Investment","Other"],
  expense: ["Food","Transport","Rent","Shopping","Bills","Health","Entertainment","Other"]
};
let transactions = [];
let editingId = null;

const $ = id => document.getElementById(id);
const el = {
  amount:$("amount"), category:$("category"), date:$("date"), desc:$("description"),
  error:$("error"), save:$("saveBtn"), cancel:$("cancelBtn"), title:$("formTitle"),
  list:$("list"), fType:$("filterType"), fCat:$("filterCategory"),
  inc:$("totalIncome"), exp:$("totalExpense"), bal:$("balance")
};
const typeInputs = document.querySelectorAll('input[name="type"]');
const getType = () => document.querySelector('input[name="type"]:checked').value;

const ICONS = {Salary:"💼",Freelance:"💻",Gift:"🎁",Investment:"📈",Food:"🍔",Transport:"🚌",Rent:"🏠",Shopping:"🛍️",Bills:"💡",Health:"💊",Entertainment:"🎬",Other:"📦"};
const money = n => n.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
const today = () => new Date().toISOString().slice(0,10);

function fillCategories(){
  el.category.innerHTML = "";
  const current = el.category.dataset.keep;
  CATEGORIES[getType()].forEach(c=>{
    const o = document.createElement("option"); o.value = o.textContent = c; el.category.appendChild(o);
  });
  if(current && CATEGORIES[getType()].includes(current)) el.category.value = current;
}
function fillFilterCategories(){
  const prev = el.fCat.value || "all";
  const all = [...new Set([...CATEGORIES.income, ...CATEGORIES.expense])].sort();
  el.fCat.innerHTML = '<option value="all">All</option>' + all.map(c=>`<option>${c}</option>`).join("");
  el.fCat.value = all.includes(prev) ? prev : "all";
}

function resetForm(){
  editingId = null;
  el.amount.value = ""; el.desc.value = ""; el.date.value = today();
  document.querySelector('input[name="type"][value="expense"]').checked = true;
  el.category.dataset.keep = "";
  fillCategories();
  el.title.textContent = "Add Transaction";
  el.save.textContent = "Add Transaction";
  el.cancel.hidden = true;
  el.error.textContent = "";
}

function save(){
  const amount = parseFloat(el.amount.value);
  const description = el.desc.value.trim();
  const date = el.date.value;
  if(!(amount > 0)) return el.error.textContent = "Enter an amount greater than 0.";
  if(!date) return el.error.textContent = "Please choose a date.";
  if(!description) return el.error.textContent = "Please add a description.";
  const tx = { id: editingId || String(Date.now()) + Math.random().toString(36).slice(2,6),
    type:getType(), amount, category:el.category.value, date, description };
  if(editingId) transactions = transactions.map(t => t.id === editingId ? tx : t);
  else transactions.push(tx);
  persist(); resetForm(); render();
}

function edit(id){
  const t = transactions.find(x => x.id === id); if(!t) return;
  editingId = id;
  document.querySelector(`input[name="type"][value="${t.type}"]`).checked = true;
  el.category.dataset.keep = t.category;
  fillCategories();
  el.amount.value = t.amount; el.date.value = t.date; el.desc.value = t.description;
  el.title.textContent = "Edit Transaction";
  el.save.textContent = "Save Changes";
  el.cancel.hidden = false; el.error.textContent = "";
  el.amount.focus(); window.scrollTo({top:0,behavior:"smooth"});
}

let pendingDelete = null;
function remove(id, btn){
  // inline two-step confirm (confirm() dialogs are blocked in published pages)
  if(pendingDelete !== id){
    pendingDelete = id; render(); return;
  }
  transactions = transactions.filter(t => t.id !== id);
  pendingDelete = null;
  if(editingId === id) resetForm();
  persist(); render();
}

function render(){
  const inc = transactions.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
  const exp = transactions.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);
  el.inc.textContent = money(inc); el.exp.textContent = money(exp);
  const b = inc - exp;
  el.bal.textContent = money(b);
  el.bal.className = b < 0 ? "expense" : "income";

  const ft = el.fType.value, fc = el.fCat.value;
  const rows = transactions
    .filter(t => (ft==="all" || t.type===ft) && (fc==="all" || t.category===fc))
    .sort((a,b)=> b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

  el.list.innerHTML = "";
  if(!rows.length){
    el.list.innerHTML = `<li class="empty">${transactions.length ? "No transactions match the filters." : "No transactions yet. Add your first one!"}</li>`;
    return;
  }
  rows.forEach(t=>{
    const li = document.createElement("li"); li.className = "tx";
    const info = document.createElement("div"); info.className = "info";
    const title = document.createElement("b"); title.textContent = t.description;
    const meta = document.createElement("span"); meta.textContent = `${t.category} • ${t.date}`;
    info.append(title, meta);
    const right = document.createElement("div"); right.className = "right";
    const amt = document.createElement("span");
    amt.className = "amt " + t.type;
    amt.textContent = (t.type==="income" ? "+" : "−") + money(t.amount);
    const eb = document.createElement("button"); eb.className = "small"; eb.textContent = "Edit";
    eb.onclick = () => edit(t.id);
    const db = document.createElement("button"); db.className = "small del";
    db.textContent = pendingDelete === t.id ? "Confirm?" : "Delete";
    db.onclick = () => remove(t.id);
    right.append(amt, eb, db);
    const ic = document.createElement("span");
    ic.className = "cat-ico " + t.type; ic.textContent = ICONS[t.category] || "💸";
    li.append(ic, info, right);
    el.list.appendChild(li);
  });
}

typeInputs.forEach(r => r.addEventListener("change", () => { el.category.dataset.keep = ""; fillCategories(); }));
el.save.addEventListener("click", save);
el.cancel.addEventListener("click", resetForm);
[el.fType, el.fCat].forEach(s => s.addEventListener("change", () => { pendingDelete = null; render(); }));
document.addEventListener("keydown", e => {
  if(e.key === "Enter" && e.target.matches("#amount,#date,#description")) save();
});

/* ---------- Export (Excel) ---------- */
const xMonth = $("exportMonth"), xMsg = $("exportMsg");
const r2 = n => Math.round(n * 100) / 100;

function latestMonth(){
  const ms = transactions.map(t => t.date.slice(0,7)).sort();
  return ms.length ? ms[ms.length-1] : today().slice(0,7);
}
function exportMsg(text, ok){
  xMsg.textContent = text;
  xMsg.style.color = ok ? "var(--income)" : "var(--expense)";
}
function buildWorkbook(month){
  const inMonth = transactions.filter(t => t.date.startsWith(month)).sort((a,b) => a.date.localeCompare(b.date));
  const days = {};
  inMonth.forEach(t => {
    const d = days[t.date] || (days[t.date] = {Date:t.date, Income:0, Expense:0});
    d[t.type === "income" ? "Income" : "Expense"] += t.amount;
  });
  const daily = Object.values(days).map(d => ({Date:d.Date, Income:r2(d.Income), Expense:r2(d.Expense), Net:r2(d.Income - d.Expense)}));
  const months = {};
  transactions.forEach(t => {
    const k = t.date.slice(0,7);
    const m = months[k] || (months[k] = {Month:k, Income:0, Expense:0});
    m[t.type === "income" ? "Income" : "Expense"] += t.amount;
  });
  const monthly = Object.keys(months).sort().map(k => ({Month:k, Income:r2(months[k].Income), Expense:r2(months[k].Expense), Balance:r2(months[k].Income - months[k].Expense)}));
  const all = inMonth.map(t => ({Date:t.date, Type:t.type, Category:t.category, Description:t.description, Amount:r2(t.amount)}));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(daily, {header:["Date","Income","Expense","Net"]}), "Daily");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(monthly, {header:["Month","Income","Expense","Balance"]}), "Monthly");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(all, {header:["Date","Type","Category","Description","Amount"]}), "Transactions");
  return wb;
}
async function saveFile(name, blob){
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$("exportBtn").addEventListener("click", async () => {
  const month = parseMonth(xMonth.value);
  if(!month) return exportMsg("Enter a month like 2026-12 or 12/2026, or use the calendar button.", false);
  xMonth.value = month;
  if(typeof XLSX === "undefined") return exportMsg("Excel library could not load. Check your connection and reload.", false);
  if(!transactions.some(t => t.date.startsWith(month))) return exportMsg("No transactions in " + month + ".", false);
  try{
    const buf = XLSX.write(buildWorkbook(month), {bookType:"xlsx", type:"array"});
    const blob = new Blob([buf], {type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
    await saveFile("expenses-" + month + ".xlsx", blob);
    exportMsg("Report ready: expenses-" + month + ".xlsx", true);
  }catch(e){
    exportMsg(e && e.code === "declined" ? "Download cancelled." : "Could not download the file.", false);
  }
});

const calBtn = $("calBtn"), pop = $("mpop");
let pickYear = new Date().getFullYear();
function parseMonth(s){
  s = (s || "").trim();
  let y, m, r;
  if((r = s.match(/^(\d{4})[-\/.](\d{1,2})$/))){ y = +r[1]; m = +r[2]; }
  else if((r = s.match(/^(\d{1,2})[-\/.](\d{4})$/))){ m = +r[1]; y = +r[2]; }
  else return null;
  if(m < 1 || m > 12) return null;
  return y + "-" + String(m).padStart(2, "0");
}
xMonth.value = latestMonth();
const MN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function drawPicker(){
  $("yLabel").textContent = pickYear;
  const sel = parseMonth(xMonth.value);
  const g = $("mgrid"); g.innerHTML = "";
  MN.forEach((n, i) => {
    const key = pickYear + "-" + String(i + 1).padStart(2, "0");
    const b = document.createElement("button");
    b.type = "button"; b.className = "small"; b.textContent = n;
    if(key === sel){ b.style.background = "var(--primary)"; b.style.color = "#fff"; }
    b.onclick = () => { xMonth.value = key; pop.hidden = true; exportMsg("", true); };
    g.appendChild(b);
  });
}
calBtn.addEventListener("click", e => {
  e.stopPropagation();
  if(pop.hidden){
    const p = parseMonth(xMonth.value);
    if(p) pickYear = +p.slice(0, 4);
    drawPicker(); pop.hidden = false;
  } else pop.hidden = true;
});
$("yPrev").onclick = () => { pickYear--; drawPicker(); };
$("yNext").onclick = () => { pickYear++; drawPicker(); };
document.addEventListener("click", e => { if(!pop.hidden && !pop.contains(e.target)) pop.hidden = true; });
document.addEventListener("keydown", e => { if(e.key === "Escape") pop.hidden = true; });
xMonth.addEventListener("blur", () => {
  const p = parseMonth(xMonth.value);
  if(p) xMonth.value = p;
});
xMonth.addEventListener("keydown", e => {
  if(e.key === "Enter") $("exportBtn").click();
});
fillFilterCategories();
resetForm();
render();

/* ---------- Accounts & encryption ----------
   Each account has a random data key that encrypts its transactions (AES-GCM).
   That data key is stored locked twice: once with a key derived from the
   password and once with a key derived from a recovery key shown at sign-up.
   Passwords and recovery keys are never stored. */
const USERS_KEY = "et_users", VAULT_PREFIX = "et_vault_", LEGACY_KEY = "expense-tracker-transactions";
const SESSION_KEY = "et_session", LAST_KEY = "et_last";
const ITERATIONS = 310000, IDLE_MS = 10 * 60 * 1000;
const RK_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const encoder = new TextEncoder(), decoder = new TextDecoder();
let session = null;          // { name, key, raw } while logged in
let saveChain = Promise.resolve();
let idleTimer = null, lastStamp = 0, failedAttempts = 0, lockedUntil = 0, authMode = "login";

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const toB64 = buf => {
  const b = new Uint8Array(buf); let s = "";
  for(let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromB64 = str => Uint8Array.from(atob(str), c => c.charCodeAt(0));
const randomBytes = n => crypto.getRandomValues(new Uint8Array(n));
function getUsers(){
  try{ return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; }catch(e){ return {}; }
}
const saveUsers = u => localStorage.setItem(USERS_KEY, JSON.stringify(u));

async function deriveKey(secret, salt){
  const base = await crypto.subtle.importKey("raw", encoder.encode(secret), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    {name:"PBKDF2", salt, iterations:ITERATIONS, hash:"SHA-256"},
    base, {name:"AES-GCM", length:256}, false, ["encrypt","decrypt"]);
}
async function encryptBytes(key, bytes){
  const iv = randomBytes(12);
  const ct = await crypto.subtle.encrypt({name:"AES-GCM", iv}, key, bytes);
  return JSON.stringify({iv:toB64(iv), data:toB64(ct)});
}
async function decryptBytes(key, text){
  const box = JSON.parse(text);
  return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM", iv:fromB64(box.iv)}, key, fromB64(box.data)));
}
const encryptJSON = (key, value) => encryptBytes(key, encoder.encode(JSON.stringify(value)));
async function decryptJSON(key, text){
  const v = JSON.parse(decoder.decode(await decryptBytes(key, text)));
  return Array.isArray(v) ? v : [];
}
const dekKey = raw => crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt","decrypt"]);
function newRecoveryKey(){
  let s = "";
  for(const x of randomBytes(24)) s += RK_ALPHABET[x & 31];
  return s.match(/.{4}/g).join("-");
}
const normRecovery = s => (s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

// Builds the stored account record: data key locked by password and by a fresh recovery key.
async function makeRecord(raw, passwordKey, saltB64){
  const recoveryKey = newRecoveryKey(), rsalt = randomBytes(16);
  const rkek = await deriveKey(normRecovery(recoveryKey), rsalt);
  return {
    recoveryKey,
    record: {v:2, salt:saltB64, wrapP:await encryptBytes(passwordKey, raw), rsalt:toB64(rsalt), wrapR:await encryptBytes(rkek, raw)}
  };
}

async function registerAccount(name, password){
  const users = getUsers();
  if(own(users, name)) throw new Error("That username is already taken.");
  const salt = randomBytes(16), pkek = await deriveKey(password, salt);
  const raw = randomBytes(32), key = await dekKey(raw);
  let initial = [];
  if(!Object.keys(users).length){      // first account adopts older unencrypted data
    try{
      const old = JSON.parse(localStorage.getItem(LEGACY_KEY));
      if(Array.isArray(old)) initial = old;
    }catch(e){}
  }
  const {recoveryKey, record} = await makeRecord(raw, pkek, toB64(salt));
  try{
    localStorage.setItem(VAULT_PREFIX + name, await encryptJSON(key, initial));
    users[name] = record; saveUsers(users);
    if(initial.length) localStorage.removeItem(LEGACY_KEY);
  }catch(e){ throw new Error("Could not save the account. Storage may be full or blocked."); }
  return {raw, key, data:initial, recoveryKey};
}

async function loginAccount(name, password){
  const bad = new Error("Incorrect username or password.");
  const users = getUsers();
  if(!own(users, name)){
    await deriveKey(password, new Uint8Array(16));   // similar timing for unknown users
    throw bad;
  }
  const u = users[name], pkek = await deriveKey(password, fromB64(u.salt));
  const vaultText = localStorage.getItem(VAULT_PREFIX + name);
  if(u.v === 2){
    try{
      const raw = await decryptBytes(pkek, u.wrapP), key = await dekKey(raw);
      return {raw, key, data: await decryptJSON(key, vaultText)};
    }catch(e){ throw bad; }
  }
  // Account made before recovery keys existed: upgrade it and issue a recovery key.
  let data;
  try{ data = await decryptJSON(pkek, vaultText); }catch(e){ throw bad; }
  const raw = randomBytes(32), key = await dekKey(raw);
  const {recoveryKey, record} = await makeRecord(raw, pkek, u.salt);
  try{
    localStorage.setItem(VAULT_PREFIX + name, await encryptJSON(key, data));
    users[name] = record; saveUsers(users);
  }catch(e){
    try{ localStorage.setItem(VAULT_PREFIX + name, vaultText); }catch(e2){}
    throw new Error("Could not upgrade the account. Storage may be full or blocked.");
  }
  return {raw, key, data, recoveryKey};
}

async function resetPassword(name, recoveryInput, newPassword){
  const bad = new Error("Username or recovery key is incorrect.");
  const users = getUsers();
  if(!own(users, name)){
    await deriveKey(recoveryInput, new Uint8Array(16));
    throw bad;
  }
  const u = users[name];
  if(!u.wrapR) throw new Error("This account was created before recovery keys existed, so it cannot be reset.");
  let raw, key, data;
  try{
    raw = await decryptBytes(await deriveKey(normRecovery(recoveryInput), fromB64(u.rsalt)), u.wrapR);
    key = await dekKey(raw);
    data = await decryptJSON(key, localStorage.getItem(VAULT_PREFIX + name));
  }catch(e){ throw bad; }
  const salt = randomBytes(16), pkek = await deriveKey(newPassword, salt);
  const {recoveryKey, record} = await makeRecord(raw, pkek, toB64(salt));   // old recovery key is replaced
  try{ users[name] = record; saveUsers(users); }
  catch(e){ throw new Error("Could not save the new password. Storage may be full or blocked."); }
  return {raw, key, data, recoveryKey};
}

async function rotateRecovery(){
  if(!session) return;
  const users = getUsers(), u = users[session.name];
  if(!u) return;
  const recoveryKey = newRecoveryKey(), rsalt = randomBytes(16);
  const rkek = await deriveKey(normRecovery(recoveryKey), rsalt);
  u.rsalt = toB64(rsalt); u.wrapR = await encryptBytes(rkek, session.raw); u.v = 2;
  try{ saveUsers(users); showRecovery(recoveryKey); }
  catch(e){ el.error.textContent = "Could not save the new recovery key."; }
}

function persist(){
  if(!session) return;
  const {key, name} = session, snapshot = transactions.slice();
  saveChain = saveChain.then(async () => {
    try{ localStorage.setItem(VAULT_PREFIX + name, await encryptJSON(key, snapshot)); }
    catch(e){ el.error.textContent = "Could not save your changes. Storage may be full or blocked."; }
  });
}

/* ---------- Recovery key dialog ---------- */
const recModal = $("recoveryModal");
function showRecovery(key){
  $("recoveryKey").textContent = key;
  $("recSaved").checked = false; $("recDone").disabled = true;
  recModal.hidden = false;
}
function closeRecovery(){
  recModal.hidden = true; $("recoveryKey").textContent = "";
}
$("recSaved").addEventListener("change", e => { $("recDone").disabled = !e.target.checked; });
$("recDone").addEventListener("click", closeRecovery);
$("recCopy").addEventListener("click", async () => {
  const b = $("recCopy");
  try{ await navigator.clipboard.writeText($("recoveryKey").textContent); b.textContent = "Copied"; }
  catch(e){ b.textContent = "Select and copy it"; }
  setTimeout(() => { b.textContent = "Copy"; }, 1800);
});
$("recDownload").addEventListener("click", () => {
  const text = "Expense Tracker recovery key\nAccount: " + (session ? session.name : "") +
    "\nKey: " + $("recoveryKey").textContent + "\nKeep this file private.\n";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], {type:"text/plain"}));
  a.download = "expense-tracker-recovery-key.txt";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
window.addEventListener("beforeunload", e => {
  if(!recModal.hidden){ e.preventDefault(); e.returnValue = ""; }
});

/* ---------- Login screen & session ---------- */
const authBox = $("auth"), appBox = $("app"), authMsg = $("authMsg");
const authUser = $("authUser"), authPass = $("authPass"), authPass2 = $("authPass2"), authRec = $("authRec");

function setAuthMode(mode){
  authMode = mode;
  $("tabLogin").classList.toggle("active", mode === "login");
  $("tabRegister").classList.toggle("active", mode === "register");
  $("recWrap").hidden = mode !== "reset";
  $("confirmWrap").hidden = mode === "login";
  $("passLabel").textContent = mode === "reset" ? "New password" : "Password";
  $("authBtn").textContent = mode === "login" ? "Log in" : mode === "register" ? "Create account" : "Reset password";
  $("forgotBtn").hidden = mode === "register";
  $("forgotBtn").textContent = mode === "reset" ? "Back to log in" : "Forgot password?";
  authPass.autocomplete = mode === "login" ? "current-password" : "new-password";
  authMsg.textContent = "";
}
function armIdle(){
  clearTimeout(idleTimer);
  if(!session) return;
  idleTimer = setTimeout(() => logout("You were logged out after 10 minutes of inactivity."), IDLE_MS);
  if(Date.now() - lastStamp > 1000){
    lastStamp = Date.now();
    try{ sessionStorage.setItem(LAST_KEY, String(lastStamp)); }catch(e){}
  }
}
function startSession(name, raw, key, data, keep, recoveryKey){
  session = {name, key, raw};
  transactions = data;
  authPass.value = ""; authPass2.value = ""; authRec.value = ""; authMsg.textContent = "";
  $("userLabel").textContent = "Signed in as " + name;
  authBox.hidden = true; appBox.hidden = false;
  pendingDelete = null;
  el.fType.value = "all"; el.fCat.value = "all"; fillFilterCategories();
  resetForm();
  xMonth.value = latestMonth(); exportMsg("", true);
  render();
  try{
    if(keep) sessionStorage.setItem(SESSION_KEY, JSON.stringify({name, raw:toB64(raw)}));
    else sessionStorage.removeItem(SESSION_KEY);
  }catch(e){}
  lastStamp = 0; armIdle();
  if(recoveryKey) showRecovery(recoveryKey);
}
function logout(message){
  clearTimeout(idleTimer);
  session = null; transactions = []; pendingDelete = null;
  try{ sessionStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(LAST_KEY); }catch(e){}
  closeRecovery(); pop.hidden = true;
  resetForm(); el.fType.value = "all"; el.fCat.value = "all";
  exportMsg("", true); render();
  appBox.hidden = true; authBox.hidden = false;
  authPass.value = ""; authPass2.value = ""; authRec.value = "";
  setAuthMode("login");
  authMsg.textContent = message || "";
  authUser.focus();
}
async function restoreSession(){
  try{
    const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY));
    if(!saved) return;
    if(Date.now() - (Number(sessionStorage.getItem(LAST_KEY)) || 0) > IDLE_MS) throw new Error("expired");
    const raw = fromB64(saved.raw), key = await dekKey(raw);
    const data = await decryptJSON(key, localStorage.getItem(VAULT_PREFIX + saved.name));
    startSession(saved.name, raw, key, data, true);
  }catch(e){
    try{ sessionStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(LAST_KEY); }catch(e2){}
  }
}

$("tabLogin").addEventListener("click", () => setAuthMode("login"));
$("tabRegister").addEventListener("click", () => setAuthMode("register"));
$("forgotBtn").addEventListener("click", () => setAuthMode(authMode === "reset" ? "login" : "reset"));
$("logoutBtn").addEventListener("click", () => logout("You have been logged out."));
$("newRecBtn").addEventListener("click", rotateRecovery);
["pointerdown","keydown","scroll"].forEach(ev =>
  document.addEventListener(ev, () => { if(session) armIdle(); }, {passive:true}));

$("authForm").addEventListener("submit", async e => {
  e.preventDefault();
  const name = authUser.value.trim().toLowerCase(), pass = authPass.value;
  if(!(window.crypto && crypto.subtle)) return authMsg.textContent = "Secure login needs HTTPS (GitHub Pages) or localhost.";
  if(Date.now() < lockedUntil) return authMsg.textContent = "Too many attempts. Try again in " + Math.ceil((lockedUntil - Date.now())/1000) + " seconds.";
  if(!/^[a-z0-9_.-]{3,30}$/.test(name)) return authMsg.textContent = "Username must be 3-30 characters: letters, numbers, dots, dashes or underscores.";
  if(authMode === "reset" && !normRecovery(authRec.value)) return authMsg.textContent = "Enter your recovery key.";
  if(authMode !== "login"){
    if(pass.length < 8) return authMsg.textContent = "Password must be at least 8 characters.";
    if(pass !== authPass2.value) return authMsg.textContent = "Passwords do not match.";
  }else if(!pass) return authMsg.textContent = "Enter your password.";
  const btn = $("authBtn"), keep = $("keepBox").checked;
  btn.disabled = true; authMsg.textContent = "";
  try{
    const res = authMode === "login" ? await loginAccount(name, pass)
              : authMode === "register" ? await registerAccount(name, pass)
              : await resetPassword(name, authRec.value, pass);
    failedAttempts = 0;
    startSession(name, res.raw, res.key, res.data, keep, res.recoveryKey);
  }catch(err){
    authMsg.textContent = err.message;
    if(authMode !== "register" && ++failedAttempts >= 5){
      failedAttempts = 0; lockedUntil = Date.now() + 30000;
      authMsg.textContent = "Too many failed attempts. Please wait 30 seconds.";
    }
  }finally{ btn.disabled = false; }
});

setAuthMode("login");
if(window.crypto && crypto.subtle) restoreSession();
