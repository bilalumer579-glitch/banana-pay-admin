/* BANANA PAY separate admin portal — local demo data only. */
(() => {
  "use strict";
  const DB_KEY="bananaPayDemo_v1";
  const $=id=>document.getElementById(id);
  let state=loadState(), toastTimer, matchedUser=null;
  function loadState(){try{return JSON.parse(localStorage.getItem(DB_KEY))||{users:[],transactions:[],deposits:[]};}catch{return{users:[],transactions:[],deposits:[]};}}
  function save(){localStorage.setItem(DB_KEY,JSON.stringify(state));}
  function refresh(){state=loadState();}
  function id(prefix="id"){return prefix+"_"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
  function money(n){return "Rs. "+Number(n||0).toLocaleString("en-PK",{maximumFractionDigits:2});}
  function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function dateText(v){return new Date(v).toLocaleString("en-PK",{dateStyle:"medium",timeStyle:"short"});}
  function notify(s){const t=$("toast");t.textContent=s;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2800);}
  function txHTML(t){const incoming=["welcome","deposit_approved","adjustment_add"].includes(t.type);return `<tr><td>${dateText(t.createdAt)}</td><td>${esc(t.customerName||"")}</td><td>${esc(t.title)}<br><small>${esc(t.detail||"")}</small></td><td class="${incoming?"positive":"negative"}">${incoming?"+":"−"}${money(t.amount)}</td></tr>`;}
  function render(){
    refresh();
    $("statCustomers").textContent=state.users.length;
    $("statPending").textContent=state.deposits.filter(d=>d.status==="pending").length;
    $("statFunds").textContent=money(state.users.reduce((s,u)=>s+u.balance,0));
    const dep=state.deposits.slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
    $("adminDeposits").innerHTML=dep.length?`<table><thead><tr><th>CUSTOMER</th><th>AMOUNT</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>${dep.map(d=>{const u=state.users.find(x=>x.id===d.userId);return `<tr><td><b>${esc(u?.name||"Unknown")}</b><br>${esc(u?.phone||"")}</td><td>${money(d.amount)}</td><td>${d.status.toUpperCase()}</td><td>${d.status==="pending"?`<button class="table-action approve" data-dep="${d.id}" data-choice="approve">Approve</button><button class="table-action reject" data-dep="${d.id}" data-choice="reject">Reject</button>`:"—"}</td></tr>`}).join("")}</tbody></table>`:'<div class="empty-state">No deposit requests yet.</div>';
    $("adminCustomers").innerHTML=state.users.length?`<table><thead><tr><th>CUSTOMER</th><th>BALANCE</th></tr></thead><tbody>${state.users.map(u=>`<tr><td><b>${esc(u.name)}</b><br>${esc(u.phone)} · ${esc(u.city)}</td><td>${money(u.balance)}</td></tr>`).join("")}</tbody></table>`:'<div class="empty-state">No demo customers registered.</div>';
    const tx=state.transactions.slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
    $("adminTransactions").innerHTML=tx.length?`<table><thead><tr><th>DATE</th><th>CUSTOMER</th><th>ACTIVITY</th><th>AMOUNT</th></tr></thead><tbody>${tx.map(t=>{const u=state.users.find(x=>x.id===t.userId);return `<tr><td>${dateText(t.createdAt)}</td><td>${esc(u?.name||"Unknown")}</td><td>${esc(t.title)}<br><small>${esc(t.detail||"")}</small></td><td>${money(t.amount)}</td></tr>`}).join("")}</tbody></table>`:'<div class="empty-state">No transactions recorded.</div>';
    document.querySelectorAll("[data-choice]").forEach(b=>b.onclick=()=>reviewDeposit(b.dataset.dep,b.dataset.choice));
    if(matchedUser){const current=state.users.find(u=>u.id===matchedUser.id);if(!current){matchedUser=null;$("addName").value="";$("addMoneyBtn").disabled=true;}else matchedUser=current;}
  }
  function reviewDeposit(depId,choice){refresh();const d=state.deposits.find(x=>x.id===depId);if(!d||d.status!=="pending")return;const u=state.users.find(x=>x.id===d.userId);if(!u)return;if(choice==="approve"){u.balance+=d.amount;d.status="approved";state.transactions.push({id:id("tx"),userId:u.id,type:"deposit_approved",title:"Deposit approved",detail:"Admin-approved demo deposit",amount:d.amount,createdAt:new Date().toISOString()});notify("Deposit approved; demo balance updated.");}else{d.status="rejected";notify("Deposit request rejected.");}save();render();}
  function normalizePhone(v){return String(v).replace(/[\s()-]/g,"");}
  $("addPhone").addEventListener("input",()=>{refresh();const phone=normalizePhone($("addPhone").value);matchedUser=state.users.find(u=>normalizePhone(u.phone)===phone)||null;$("addName").value=matchedUser?matchedUser.name:"";$("addMoneyBtn").disabled=!matchedUser;if(phone&&!matchedUser)$("addName").placeholder="No demo customer found for this number";else $("addName").placeholder="Customer name will appear here";});
  $("adminAddMoneyForm").onsubmit=e=>{e.preventDefault();refresh();if(!matchedUser){notify("Enter a registered customer phone number.");return;}const u=state.users.find(x=>x.id===matchedUser.id),amount=Number($("addAmount").value);if(!u||!Number.isInteger(amount)||amount<=0){notify("Enter a valid whole-number amount.");return;}u.balance+=amount;state.transactions.push({id:id("tx"),userId:u.id,type:"adjustment_add",title:"Admin added money",detail:$("addNote").value.trim()||"Admin wallet credit",amount,createdAt:new Date().toISOString()});save();$("adminAddMoneyForm").reset();matchedUser=null;$("addName").value="";$("addMoneyBtn").disabled=true;render();notify(`${money(amount)} added to ${u.name}'s demo wallet.`);};
  $("adminLoginForm").onsubmit=e=>{e.preventDefault();if($("adminUser").value.trim()==="admin"&&$("adminPass").value==="banana123"){sessionStorage.setItem("bp_admin","yes");$("adminLogin").classList.add("hidden");$("adminContent").classList.remove("hidden");render();notify("Admin demo session opened.");}else notify("Incorrect prototype admin credentials.");};
  $("adminLogoutBtn").onclick=()=>{sessionStorage.removeItem("bp_admin");$("adminContent").classList.add("hidden");$("adminLogin").classList.remove("hidden");};
  if(sessionStorage.getItem("bp_admin")==="yes"){$("adminLogin").classList.add("hidden");$("adminContent").classList.remove("hidden");render();}
})();