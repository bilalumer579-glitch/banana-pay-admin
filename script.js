/* BANANA PAY — local-only educational wallet simulation.
   Data is stored in this browser's localStorage. No real payments or OTPs. */
(() => {
  "use strict";
  const DB_KEY = "bananaPayDemo_v1";
  const $ = (id) => document.getElementById(id);
  let state = loadState();
  let currentUserId = sessionStorage.getItem("bp_current_user") || null;
  let pendingSignup = null;
  let toastTimer;

  function loadState() {
    try { return JSON.parse(localStorage.getItem(DB_KEY)) || {users:[],transactions:[],deposits:[]}; }
    catch { return {users:[],transactions:[],deposits:[]}; }
  }
  function save() { localStorage.setItem(DB_KEY, JSON.stringify(state)); }
  function id(prefix="id") { return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
  function money(n) { return "Rs. " + Number(n || 0).toLocaleString("en-PK", {maximumFractionDigits:2}); }
  function escapeHTML(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function notify(message) { const t=$("toast"); t.textContent=message; t.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove("show"),2800); }
  function user() { return state.users.find(u=>u.id===currentUserId); }
  function dateText(value) { return new Date(value).toLocaleString("en-PK",{dateStyle:"medium",timeStyle:"short"}); }
  function show(view) {
    ["authView","customerView"].forEach(id=>$(id).classList.toggle("hidden",id!==view));
  }
  function authPanel(name) {
    ["signupPanel","loginPanel","otpPanel"].forEach(id=>$(id).classList.add("hidden"));
    $(name).classList.remove("hidden");
    document.querySelectorAll(".auth-tab").forEach(b=>b.classList.toggle("active",b.dataset.auth===(name==="loginPanel"?"login":"signup")));
  }
  function newUser(name,phone,city) {
    const u={id:id("user"),name:name.trim(),phone:phone.trim(),city:city.trim(),balance:1000,createdAt:new Date().toISOString()};
    state.users.push(u);
    state.transactions.push({id:id("tx"),userId:u.id,type:"welcome",title:"Welcome demo credit",detail:"Simulated welcome balance",amount:1000,createdAt:new Date().toISOString()});
    save(); return u;
  }
  function openCustomer() {
    const u=user(); if(!u){show("authView");return;}
    show("customerView"); $("welcomeName").textContent=u.name.split(" ")[0]; $("walletBalance").textContent=money(u.balance);
    $("walletDigits").textContent=u.phone.replace(/\D/g,"").slice(-4).padStart(4,"0");
    $("customerSince").textContent="BANANA PAY · DEMO MEMBER";
    $("profileInitial").textContent=u.name.trim().charAt(0).toUpperCase();
    $("profileName").textContent=u.name; $("profilePhone").textContent=u.phone; $("profileCity").textContent=u.city;
    renderTransactions(); 
  }
  function renderTransactions() {
    const u=user(); if(!u)return;
    const list=state.transactions.filter(t=>t.userId===u.id).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
    $("recentTransactions").innerHTML=list.length?list.slice(0,5).map(txHTML).join(""):'<div class="empty-state">No transactions yet. Your wallet activity will appear here.</div>';
  }
  function txHTML(t) {
    const incoming=["welcome","deposit_approved","adjustment_add"].includes(t.type);
    const sign=incoming?"+":"−";
    const icon=incoming?"↓":t.type==="send"?"↗":"↻";
    return `<div class="transaction"><span class="tx-icon">${icon}</span><div class="tx-info"><b>${escapeHTML(t.title)}</b><small>${escapeHTML(t.detail||"")} · ${dateText(t.createdAt)}</small></div><span class="tx-amount ${incoming?"positive":"negative"}">${sign}${money(t.amount)}</span></div>`;
  }
  function modal(title,body) {
    $("modalRoot").innerHTML=`<div class="modal-backdrop" id="modalBackdrop"><div class="modal"><div class="modal-head"><h2>${title}</h2><button class="close-btn" id="closeModal" aria-label="Close">×</button></div>${body}</div></div>`;
    $("closeModal").onclick=closeModal; $("modalBackdrop").onclick=e=>{if(e.target.id==="modalBackdrop")closeModal();};
  }
  function closeModal(){ $("modalRoot").innerHTML=""; }
  function openSend() {
    modal("Send demo money",`<p class="muted">Transfer simulated funds to a recipient. This does not send real money.</p><form id="sendForm"><label>Recipient name<input id="recipientName" required maxlength="60" placeholder="Recipient's name"></label><label>Recipient phone number<input id="recipientPhone" required inputmode="tel" maxlength="20" placeholder="03XX XXXXXXX"></label><label>Amount (Rs.)<input id="sendAmount" required type="number" min="1" step="1" placeholder="e.g. 250"></label><button class="primary-btn full" type="submit">Review transfer →</button></form><p class="modal-note">Available demo balance: ${money(user().balance)}</p>`);
    $("sendForm").onsubmit=e=>{e.preventDefault();const name=$("recipientName").value.trim(),phone=$("recipientPhone").value.trim(),amount=Number($("sendAmount").value),u=user();if(!name||!phone||!Number.isFinite(amount)||amount<=0||!Number.isInteger(amount)){notify("Enter valid recipient details and a whole-number amount.");return;}if(amount>u.balance){notify("Insufficient demo balance.");return;}modal("Confirm transfer",`<div class="success-modal"><div class="success-mark">↗</div><p>You are about to send</p><h2>${money(amount)}</h2><p>To <b>${escapeHTML(name)}</b><br>${escapeHTML(phone)}</p><button class="primary-btn full" id="confirmSend">Confirm demo transfer</button><button class="back-link" id="cancelSend">Cancel</button></div><p class="modal-note">This is a simulated transaction and no real money will move.</p>`);$("cancelSend").onclick=openSend;$("confirmSend").onclick=()=>{u.balance-=amount;state.transactions.push({id:id("tx"),userId:u.id,type:"send",title:"Money sent",detail:`To ${name} · ${phone}`,amount,createdAt:new Date().toISOString()});save();closeModal();openCustomer();notify("Demo transfer successful.");};};
  }
  function openDeposit() {
    modal("Request a deposit",`<p class="muted">Ask the demo administrator to add simulated funds to your wallet.</p><form id="depositForm"><label>Amount requested (Rs.)<input id="depositAmount" type="number" min="1" max="1000000" step="1" required placeholder="e.g. 500"></label><label>Note (optional)<input id="depositNote" maxlength="100" placeholder="Add a short note"></label><button class="primary-btn full" type="submit">Submit request →</button></form><p class="modal-note">A request does not add funds immediately. Admin approval is required.</p>`);
    $("depositForm").onsubmit=e=>{e.preventDefault();const amount=Number($("depositAmount").value);if(!Number.isInteger(amount)||amount<1){notify("Enter a valid whole-number amount.");return;}state.deposits.push({id:id("dep"),userId:user().id,amount,note:$("depositNote").value.trim(),status:"pending",createdAt:new Date().toISOString()});save();closeModal();notify("Deposit request submitted for admin review.");};
  }
  function openHistory() {
    const list=state.transactions.filter(t=>t.userId===user().id).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
    modal("Transaction history",list.length?`<div class="transaction-list">${list.map(txHTML).join("")}</div>`:'<div class="empty-state">No transactions yet.</div>');
  }
  function openAccount() {
    const u=user();
    modal("Profile settings",`<form id="profileForm"><label>Full name<input id="editName" required maxlength="60" value="${escapeHTML(u.name)}"></label><label>Phone number<input value="${escapeHTML(u.phone)}" disabled></label><label>City<input id="editCity" required maxlength="50" value="${escapeHTML(u.city)}"></label><button class="primary-btn full" type="submit">Save profile</button></form><p class="modal-note">Your phone number is fixed for this local demo profile.</p>`);
    $("profileForm").onsubmit=e=>{e.preventDefault();u.name=$("editName").value.trim();u.city=$("editCity").value.trim();save();closeModal();openCustomer();notify("Profile updated.");};
  }


  $("signupForm").onsubmit=e=>{e.preventDefault();const name=$("signupName").value.trim(),phone=$("signupPhone").value.trim(),city=$("signupCity").value.trim();if(state.users.some(u=>u.phone===phone)){notify("This phone number already has a demo account. Sign in instead.");return;}pendingSignup={name,phone,city};$("otpInput").value="";authPanel("otpPanel");};
  $("otpForm").onsubmit=e=>{e.preventDefault();if($("otpInput").value.trim()!=="123456"){notify("Incorrect demo code. Use 123456.");return;}const u=newUser(pendingSignup.name,pendingSignup.phone,pendingSignup.city);currentUserId=u.id;sessionStorage.setItem("bp_current_user",u.id);pendingSignup=null;openCustomer();notify("Welcome to BANANA PAY! Rs. 1,000 demo credit added.");};
  $("loginForm").onsubmit=e=>{e.preventDefault();const u=state.users.find(x=>x.phone===$("loginPhone").value.trim());if(!u){notify("No demo account found for that number.");return;}currentUserId=u.id;sessionStorage.setItem("bp_current_user",u.id);openCustomer();};
  $("copyOtp").onclick=()=>{if(navigator.clipboard?.writeText){navigator.clipboard.writeText("123456").then(()=>notify("Demo code copied."),()=>notify("Demo code: 123456"));}else notify("Demo code: 123456");};
  $("backSignup").onclick=()=>authPanel("signupPanel");
  document.querySelectorAll(".auth-tab").forEach(b=>b.onclick=()=>authPanel(b.dataset.auth==="signup"?"signupPanel":"loginPanel"));
  $("logoutBtn").onclick=()=>{currentUserId=null;sessionStorage.removeItem("bp_current_user");show("authView");authPanel("loginPanel");};
  document.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>({send:openSend,deposit:openDeposit,history:openHistory,account:openAccount}[b.dataset.open])()));
  // Keep an already-open customer tab in sync when the admin changes demo balance.
  window.addEventListener("storage", (event) => {
    if (event.key === DB_KEY) {
      state = loadState();
      if (currentUserId && user()) openCustomer();
    }
  });
  if(currentUserId&&user())openCustomer();else{currentUserId=null;sessionStorage.removeItem("bp_current_user");show("authView");authPanel("signupPanel");}
})();