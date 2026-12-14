(function(){
"use strict";
const D=window.TS_DATA;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem("ts_"+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){localStorage.setItem("ts_"+k,JSON.stringify(v))}};
const params=new URLSearchParams(location.search);
const page=document.body.dataset.page||"home";

/* ---------- theme ---------- */
if(store.get("theme","light")==="dark")document.documentElement.dataset.theme="dark";

/* ---------- users / session ---------- */
function hash(str){let h=5381;for(let i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))>>>0;return "h"+h.toString(36)}
const users=()=>store.get("users",[]);
const session=()=>store.get("session",null);
function currentUser(){const s=session();if(!s)return null;return users().find(u=>u.email===s)||null}
function memberById(id){
  const m=D.members.find(x=>x.id===id);if(m)return m;
  const u=users().find(x=>x.id===id);
  if(u)return{id:u.id,name:u.name,handle:"@"+u.handle,avatar:"images/avatar-aria.jpg",role:"Member",title:u.title||"TalkSquare member",joined:"Dec 2026",posts:0,solutions:0,likes:0,bio:u.bio||"",badges:["New Member"]};
  return{id:"guest",name:"Guest",handle:"@guest",avatar:"images/avatar-kai.jpg",role:"Member",title:"",joined:"",posts:0,solutions:0,likes:0,bio:"",badges:[]};
}
const catById=id=>D.categories.find(c=>c.id===id);

/* ---------- user-generated content merged with seed ---------- */
function allThreads(){
  const mine=store.get("myThreads",[]);
  const extraReplies=store.get("myReplies",{}); // threadId -> [replies]
  const likes=store.get("likes",{}); // key -> true
  const seed=D.threads.map(t=>{
    const replies=[...t.replies,...(extraReplies[t.id]||[])];
    return {...t,replies,replyCount:replies.length,likeCount:t.likes+(likes["t_"+t.id]?1:0)};
  });
  const userT=mine.map(t=>{
    const replies=[...(extraReplies[t.id]||[])];
    return {...t,replies,replyCount:replies.length,likeCount:t.likes+(likes["t_"+t.id]?1:0)};
  });
  return [...userT,...seed];
}
const threadById=id=>allThreads().find(t=>t.id===id);
const bookmarks=()=>store.get("bookmarks",[]);
const watched=()=>store.get("watched",[]);
const notifications=()=>store.get("notifications",[
 {id:"n1",text:"Aria Rahman replied in “Redesigned our checkout”",time:"18 min ago",read:false,link:"thread.html?id=t3"},
 {id:"n2",text:"Your watched thread “Freelancers: how do you price…” has 3 new replies",time:"1 hr ago",read:false,link:"thread.html?id=t5"},
 {id:"n3",text:"Welcome to TalkSquare — complete your profile to earn the New Member badge",time:"2 hrs ago",read:true,link:"dashboard.html"}
]);

/* ---------- toast / modal ---------- */
function toast(msg){let t=$(".toast");if(!t){t=document.createElement("div");t.className="toast";document.body.appendChild(t)}t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3200)}
function modal(html){let m=$(".modal-bg");if(!m){m=document.createElement("div");m.className="modal-bg";m.innerHTML='<div class="modal"></div>';document.body.appendChild(m);m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("open")})}
  m.querySelector(".modal").innerHTML=html;m.classList.add("open");return m}
const closeModal=()=>{const m=$(".modal-bg");if(m)m.classList.remove("open")};
function requireLogin(action){
  if(currentUser())return true;
  modal(`<h3>Sign in to ${esc(action)}</h3><p class="muted">Join 48,000+ members asking questions and sharing what they know. It takes under a minute.</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><a class="btn" href="signup.html">Create free account</a><a class="btn ghost" href="login.html">Sign in</a></div>`);
  return false;
}

/* ---------- chrome ---------- */
function header(){
  const u=currentUser();
  const unread=u?notifications().filter(n=>!n.read).length:0;
  const links=[["index.html","Home","home"],["forums.html","Categories","forums"],["search.html","Search","search"],["members.html","Members","members"],["guidelines.html","Guidelines","guidelines"]];
  return `<header class="topbar"><div class="wrap topbar-in">
   <button class="icon-btn burger" id="burger" aria-label="Menu">☰</button>
   <a class="logo" href="index.html"><span class="logo-mark">💬</span>TalkSquare</a>
   <nav class="nav" id="mainNav">${links.map(l=>`<a href="${l[0]}" class="${page===l[2]?"active":""}">${l[1]}</a>`).join("")}</nav>
   <div class="top-actions">
    <button class="icon-btn" id="themeBtn" aria-label="Toggle theme" title="Dark / light">${document.documentElement.dataset.theme==="dark"?"☀️":"🌙"}</button>
    ${u?`<a class="icon-btn" href="dashboard.html?tab=notifications" aria-label="Notifications">🔔${unread?`<span class="badge-dot">${unread}</span>`:""}</a>
    <a class="btn small amber" href="new-thread.html">+ New Thread</a>
    <a href="dashboard.html" title="${esc(u.name)} — your dashboard"><img class="avatar sm" src="images/avatar-aria.jpg" alt="${esc(u.name)}"></a>`
    :`<a class="btn small ghost" href="login.html">Sign in</a><a class="btn small" href="signup.html">Join free</a>`}
   </div></div></header>`;
}
function footer(){
  return `<footer><div class="wrap"><div class="foot-grid">
   <div><a class="logo" href="index.html"><span class="logo-mark">💬</span>TalkSquare</a>
   <p class="muted" style="max-width:22rem">A friendly forum where 48,000+ people ask better questions, share what they know, and mark the answers that helped.</p>
   <p class="small"><span class="online-dot"></span> <b>1,284 members online now</b></p></div>
   <div><h3>Categories</h3>${D.categories.slice(0,5).map(c=>`<a href="forum.html?cat=${c.id}">${c.name}</a>`).join("")}<a href="forums.html">All categories →</a></div>
   <div><h3>Community</h3><a href="members.html">Members</a><a href="search.html">Search threads</a><a href="new-thread.html">Start a thread</a><a href="guidelines.html">Guidelines</a></div>
   <div><h3>TalkSquare</h3><a href="about.html">About us</a><a href="contact.html">Contact</a><a href="faq.html">FAQ</a><a href="signup.html">Join free</a></div>
  </div><div class="foot-bottom"><span>© 2026 TalkSquare Community. Be kind, search first, mark solutions.</span><span>hello@talksquare.community</span></div></div></footer>`;
}
function mountChrome(){
  document.body.insertAdjacentHTML("afterbegin",header());
  document.body.insertAdjacentHTML("beforeend",footer());
  $("#burger")?.addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
  $("#themeBtn")?.addEventListener("click",()=>{
    const dark=document.documentElement.dataset.theme!=="dark";
    document.documentElement.dataset.theme=dark?"dark":"light";
    store.set("theme",dark?"dark":"light");
    $("#themeBtn").textContent=dark?"☀️":"🌙";
    toast(dark?"Dark theme on 🌙":"Light theme on ☀️");
  });
}

/* ---------- shared bits ---------- */
const prefixChip=p=>`<span class="chip ${{Question:"q",Guide:"guide",Showcase:"show",Discussion:"disc",Announcement:"ann"}[p]||""}">${esc(p)}</span>`;
function threadRow(t){
  const a=memberById(t.author),c=catById(t.cat);
  return `<article class="thread-row">
   <a href="member.html?id=${a.id}"><img class="avatar" src="${a.avatar}" alt="${esc(a.name)}"></a>
   <div class="thread-main">
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:5px">${t.pinned?'<span class="chip pin">📌 Pinned</span>':""}${prefixChip(t.prefix)}${t.solved?'<span class="chip solved">✓ Solved</span>':""}${t.hot?'<span class="chip hot">🔥 Hot</span>':""}</div>
    <a class="thread-title" href="thread.html?id=${t.id}">${esc(t.title)}</a>
    <div class="thread-meta"><span>by <a href="member.html?id=${a.id}"><b>${esc(a.name)}</b></a></span><span>${esc(t.time)}</span>
    ${c?`<span>in <a href="forum.html?cat=${c.id}" style="color:${c.color};font-weight:700">${c.icon} ${c.name}</a></span>`:""}
    <span>${(t.tags||[]).map(tag=>`<a class="tag" href="search.html?q=${encodeURIComponent(tag)}">#${esc(tag)}</a>`).join(" ")}</span></div>
   </div>
   <div class="thread-nums"><b>${t.replyCount}</b>replies<br><b style="margin-top:6px">${t.views.toLocaleString()}</b>views</div>
  </article>`;
}
function topMembersCard(){
  const top=[...D.members].sort((a,b)=>b.solutions-a.solutions).slice(0,5);
  return `<div class="card side-card"><h3>🏆 Top helpers</h3>${top.map((m,i)=>`
   <div class="rank-row"><b style="width:20px">${i+1}</b><a href="member.html?id=${m.id}"><img class="avatar sm" src="${m.avatar}" alt="${esc(m.name)}"></a>
   <div style="flex:1;min-width:0"><a href="member.html?id=${m.id}"><b>${esc(m.name)}</b></a><div class="small muted">${m.solutions.toLocaleString()} solutions</div></div>
   <span class="chip">${esc(m.role)}</span></div>`).join("")}
   <a class="btn ghost small" href="members.html" style="margin-top:12px">All members →</a></div>`;
}
function trendingCard(){
  const hot=allThreads().filter(t=>t.hot).slice(0,4);
  return `<div class="card side-card"><h3>🔥 Trending now</h3>${hot.map(t=>`
   <div class="rank-row"><div style="flex:1;min-width:0"><a href="thread.html?id=${t.id}"><b>${esc(t.title)}</b></a>
   <div class="small muted">${t.replyCount} replies · ${t.views.toLocaleString()} views</div></div></div>`).join("")}</div>`;
}
const sortThreads=(list,mode)=>{
  const arr=[...list];
  if(mode==="replies")arr.sort((a,b)=>b.replyCount-a.replyCount);
  else if(mode==="views")arr.sort((a,b)=>b.views-a.views);
  else if(mode==="likes")arr.sort((a,b)=>b.likeCount-a.likeCount);
  else arr.sort((a,b)=>(b.pinned-a.pinned)||0);
  return arr;
};

/* ---------- pages ---------- */
function pageHome(){
  const threads=allThreads();
  const latest=threads.slice(0,6);
  $("#app").innerHTML=`
  <section class="hero"><div class="wrap hero-grid">
   <div><span class="chip solved">● 1,284 members online now</span>
   <h1 style="margin-top:14px">Ask anything.<br>Answer kindly.<br><span style="color:var(--brand)">Mark what helped.</span></h1>
   <p class="lead">TalkSquare is where developers, designers, students, founders and curious people solve real problems together — 91,845 threads and counting.</p>
   <form class="searchbar" id="heroSearch"><input type="search" name="q" placeholder="Search 91,845 threads… try “pricing” or “git”" aria-label="Search threads"><button class="btn" type="submit">Search</button></form>
   <div class="pills">${["freelance","git","exams","portfolio","dark-mode"].map(t=>`<a class="pill" href="search.html?q=${t}">#${t}</a>`).join("")}</div>
   <div class="stats"><div><b>48,210</b><span>members</span></div><div><b>91,845</b><span>threads</span></div><div><b>684,300</b><span>posts</span></div><div><b>31,402</b><span>solutions marked</span></div></div></div>
   <img class="hero-img" src="images/hero-forum.jpg" alt="TalkSquare members discussing ideas around a table">
  </div></section>
  <section class="section"><div class="wrap">
   <div class="section-head"><div><h2>Browse categories</h2><p class="muted">Eight rooms, each with its own regulars and moderators.</p></div><a class="btn ghost" href="forums.html">All categories →</a></div>
   <div class="grid cats">${D.categories.map(c=>{
     const count=threads.filter(t=>t.cat===c.id).length;
     return `<a class="card cat-card" href="forum.html?cat=${c.id}"><img src="${c.img}" alt="${esc(c.name)}">
     <div class="cat-body"><div class="cat-icon" style="background:${c.color}22">${c.icon}</div>
     <h3 style="margin-top:10px">${c.name}</h3><p class="muted small">${c.desc}</p>
     <div class="cat-meta"><span><b>${c.threads.toLocaleString()}</b> threads</span><span><b>${c.posts.toLocaleString()}</b> posts</span><span>${count} active today</span></div></div></a>`}).join("")}</div>
  </div></section>
  <section class="section" style="padding-top:0"><div class="wrap layout">
   <div><div class="section-head"><h2>Latest activity</h2><a class="btn amber" href="new-thread.html">+ Start a thread</a></div>
   <div id="latestList">${latest.map(threadRow).join("")}</div>
   <a class="btn ghost" href="search.html">Browse all threads →</a></div>
   <aside>${trendingCard()}${topMembersCard()}
    <div class="card side-card"><h3>✉️ The Sunday Square</h3><p class="muted small">The week's five best threads, every Sunday morning. Read by 19,400 members.</p>
    <form id="newsForm"><input type="email" name="email" placeholder="you@example.com" aria-label="Email for newsletter"><button class="btn" style="margin-top:10px;width:100%;justify-content:center" type="submit">Subscribe free</button></form></div>
   </aside>
  </div></section>
  <section class="section" style="padding-top:0"><div class="wrap"><div class="card" style="display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:center" id="ctaCard">
   <div><h2>Your first answer is closer than you think</h2><p class="muted">Most questions get a first reply within 42 minutes. Join free, introduce yourself in the welcome thread, and ask the thing you have been stuck on.</p>
   <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><a class="btn" href="signup.html">Join TalkSquare free</a><a class="btn ghost" href="thread.html?id=t15">Read the welcome thread</a></div></div>
   <img src="images/community.jpg" alt="Members meeting in person" style="border-radius:14px;aspect-ratio:16/10;object-fit:cover;width:100%">
  </div></div></section>`;
  $("#heroSearch").addEventListener("submit",e=>{e.preventDefault();const q=new FormData(e.target).get("q");location.href="search.html?q="+encodeURIComponent(q||"")});
  $("#newsForm").addEventListener("submit",e=>{e.preventDefault();const em=new FormData(e.target).get("email");
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){toast("Please enter a valid email address");return}
    store.set("newsletter",em);toast("Subscribed! First Sunday Square arrives this weekend ✉️");e.target.reset()});
  if(innerWidth<800)$("#ctaCard").style.gridTemplateColumns="1fr";
}

function pageForums(){
  $("#app").innerHTML=`<div class="wrap"><div class="page-head"><h1>Categories</h1>
  <p class="muted" style="max-width:40rem">Pick a room and jump in. Not sure where your question belongs? Start in Help Desk and a moderator will move it.</p></div>
  <div class="toolbar"><div class="grow"><input type="search" id="catSearch" placeholder="Search categories…"></div>
  <select id="catSort" style="width:auto"><option value="posts">Most posts</option><option value="threads">Most threads</option><option value="members">Most members</option><option value="name">Name A–Z</option></select></div>
  <div id="catList"></div></div>`;
  const threads=allThreads();
  function render(){
    const q=$("#catSearch").value.toLowerCase(),mode=$("#catSort").value;
    let list=D.categories.filter(c=>(c.name+" "+c.desc).toLowerCase().includes(q));
    list.sort((a,b)=>mode==="name"?a.name.localeCompare(b.name):b[mode]-a[mode]);
    $("#catList").innerHTML=list.length?list.map(c=>{
      const recent=threads.find(t=>t.cat===c.id);
      return `<div class="card" style="display:flex;gap:18px;margin-bottom:14px;align-items:center;flex-wrap:wrap">
      <img src="${c.img}" alt="${esc(c.name)}" style="width:150px;height:100px;object-fit:cover;border-radius:12px">
      <div style="flex:1;min-width:240px"><h3><a href="forum.html?cat=${c.id}">${c.icon} ${c.name}</a></h3><p class="muted small">${c.desc}</p>
      ${recent?`<p class="small">Latest: <a href="thread.html?id=${recent.id}" style="color:var(--brand);font-weight:600">${esc(recent.title)}</a> <span class="muted">· ${esc(recent.time)}</span></p>`:""}</div>
      <div class="thread-nums" style="display:block"><b>${c.threads.toLocaleString()}</b>threads<br><b style="margin-top:6px">${c.posts.toLocaleString()}</b>posts</div>
      <a class="btn small" href="forum.html?cat=${c.id}">Open →</a></div>`}).join("")
      :`<div class="empty card"><h3>No categories match “${esc(q)}”</h3><p>Try a shorter search.</p></div>`;
  }
  $("#catSearch").addEventListener("input",render);$("#catSort").addEventListener("change",render);render();
}

function pageForum(){
  const cat=catById(params.get("cat"))||D.categories[0];
  $("#app").innerHTML=`<div class="wrap">
   <p class="breadcrumb"><a href="index.html">Home</a> › <a href="forums.html">Categories</a> › ${cat.name}</p>
   <div class="card" style="padding:0;overflow:hidden;margin-bottom:20px"><img src="${cat.img}" alt="${esc(cat.name)}" style="height:190px;width:100%;object-fit:cover">
   <div style="padding:20px"><h1 style="font-size:2rem">${cat.icon} ${cat.name}</h1><p class="muted" style="max-width:44rem">${cat.desc}</p>
   <div class="cat-meta"><span><b>${cat.threads.toLocaleString()}</b> threads</span><span><b>${cat.posts.toLocaleString()}</b> posts</span><span><b>${cat.members.toLocaleString()}</b> members</span></div></div></div>
   <div class="toolbar"><div class="grow"><input type="search" id="tSearch" placeholder="Search in ${esc(cat.name)}…"></div>
   <select id="tSort" style="width:auto"><option value="recent">Latest activity</option><option value="replies">Most replies</option><option value="views">Most views</option><option value="likes">Most liked</option></select>
   <a class="btn amber" href="new-thread.html?cat=${cat.id}">+ New Thread</a></div>
   <div class="pills" id="prefixPills" style="margin-bottom:16px">${["All","Question","Discussion","Guide","Showcase","Solved"].map((p,i)=>`<button class="pill ${i===0?"on":""}" data-p="${p}">${p}</button>`).join("")}</div>
   <div class="layout"><div id="threadList"></div><aside>${trendingCard()}${topMembersCard()}</aside></div></div>`;
  let prefix="All";
  function render(){
    const q=$("#tSearch").value.toLowerCase();
    let list=allThreads().filter(t=>t.cat===cat.id);
    if(prefix==="Solved")list=list.filter(t=>t.solved);
    else if(prefix!=="All")list=list.filter(t=>t.prefix===prefix);
    if(q)list=list.filter(t=>(t.title+" "+t.body+" "+(t.tags||[]).join(" ")).toLowerCase().includes(q));
    list=sortThreads(list,$("#tSort").value);
    $("#threadList").innerHTML=list.length?list.map(threadRow).join("")
      :`<div class="empty card"><h3>No threads here yet</h3><p>Be the first to start this conversation.</p><a class="btn" href="new-thread.html?cat=${cat.id}">Start a thread</a></div>`;
  }
  $("#tSearch").addEventListener("input",render);$("#tSort").addEventListener("change",render);
  $$("#prefixPills .pill").forEach(b=>b.addEventListener("click",()=>{$$("#prefixPills .pill").forEach(x=>x.classList.remove("on"));b.classList.add("on");prefix=b.dataset.p;render()}));
  render();
}

function pageThread(){
  const t=threadById(params.get("id"));
  if(!t){$("#app").innerHTML=`<div class="wrap"><div class="empty card" style="margin-top:40px"><h2>Thread not found</h2><p>It may have been moved or removed.</p><a class="btn" href="forums.html">Browse categories</a></div></div>`;return}
  const cat=catById(t.cat),author=memberById(t.author),u=currentUser();
  const likes=store.get("likes",{});
  const isBookmarked=bookmarks().includes(t.id),isWatched=watched().includes(t.id);
  const related=allThreads().filter(x=>x.cat===t.cat&&x.id!==t.id).slice(0,3);
  const postHtml=(p,isOp)=>{
    const m=memberById(p.author);
    const key=(isOp?"t_":"r_")+t.id+"_"+(p.id||p.author+p.time);
    return `<article class="post ${p.solution?"solution":""}">
     <div class="post-side"><a href="member.html?id=${m.id}"><img class="avatar lg" src="${m.avatar}" alt="${esc(m.name)}"></a>
     <div><a href="member.html?id=${m.id}"><b>${esc(m.name)}</b></a></div>
     <div class="small muted">${esc(m.handle)}</div><span class="chip" style="margin-top:6px">${esc(m.role)}</span>
     <div class="small muted" style="margin-top:8px">${m.posts.toLocaleString()} posts<br>${m.solutions.toLocaleString()} solutions</div></div>
     <div class="post-body">
      <div class="thread-meta"><span>${esc(p.time)}</span>${isOp?'<span class="chip pin">Original post</span>':""}${p.solution?'<span class="chip solved">✓ Solution</span>':""}</div>
      <p>${esc(p.body)}</p>
      <div class="post-actions">
       <button class="act like-btn ${likes[key]?"on":""}" data-key="${key}">♥ <span>${(p.likes||0)+(likes[key]?1:0)}</span></button>
       <button class="act reply-btn" data-name="${esc(m.name)}">↩ Reply</button>
       <button class="act share-btn">🔗 Share</button>
       ${u&&t.author===u.id&&!isOp&&t.prefix==="Question"&&!t.solved?`<button class="act solve-btn" data-author="${p.author}" data-time="${esc(p.time)}">✓ Mark as solution</button>`:""}
       <button class="act report-btn">⚑ Report</button>
      </div></div></article>`;
  };
  $("#app").innerHTML=`<div class="wrap">
   <p class="breadcrumb"><a href="index.html">Home</a> › <a href="forum.html?cat=${cat.id}">${cat.name}</a> › Thread</p>
   <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">${prefixChip(t.prefix)}${t.solved?'<span class="chip solved">✓ Solved</span>':""}${t.hot?'<span class="chip hot">🔥 Hot</span>':""}${t.pinned?'<span class="chip pin">📌 Pinned</span>':""}</div>
   <h1 style="font-size:clamp(1.6rem,3.4vw,2.4rem);max-width:52rem">${esc(t.title)}</h1>
   <div class="thread-meta" style="margin-bottom:18px"><span>Started by <a href="member.html?id=${author.id}"><b>${esc(author.name)}</b></a></span><span>${esc(t.time)}</span>
   <span>${t.views.toLocaleString()} views</span><span>${t.replyCount} replies</span>
   <span>${(t.tags||[]).map(tag=>`<a class="tag" href="search.html?q=${encodeURIComponent(tag)}">#${esc(tag)}</a>`).join(" ")}</span></div>
   <div class="layout"><div>
    ${postHtml({author:t.author,time:t.time,body:t.body,likes:t.likes},true)}
    <h2 style="font-size:1.4rem;margin:24px 0 14px">${t.replyCount} ${t.replyCount===1?"reply":"replies"}</h2>
    <div id="replies">${t.replies.map(r=>postHtml(r,false)).join("")||'<div class="empty card">No replies yet — yours could be the one that helps.</div>'}</div>
    <div class="card" id="composer">
     <h3>${u?"Join the conversation":"Sign in to reply"}</h3>
     ${u?`<form id="replyForm"><textarea name="body" rows="4" placeholder="Share your experience, a resource, or a kind follow-up question…" aria-label="Your reply"></textarea>
     <div class="field-err" id="replyErr">Please write at least 10 characters.</div>
     <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap"><button class="btn" type="submit">Post reply</button>
     <button class="btn ghost" type="button" id="previewBtn">Preview</button></div><div id="previewBox"></div></form>`
     :`<p class="muted">Reading is open to everyone. Posting takes a free account — under a minute to create.</p>
     <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="signup.html">Create free account</a><a class="btn ghost" href="login.html">Sign in</a></div>`}
    </div>
   </div>
   <aside>
    <div class="card side-card"><h3>Thread tools</h3>
     <button class="act ${isBookmarked?"on":""}" id="bmBtn" style="width:100%;margin-bottom:8px">${isBookmarked?"★ Bookmarked":"☆ Bookmark thread"}</button>
     <button class="act ${isWatched?"on":""}" id="watchBtn" style="width:100%;margin-bottom:8px">${isWatched?"🔔 Watching — notified of replies":"🔕 Watch for replies"}</button>
     <button class="act share-btn" style="width:100%">🔗 Copy thread link</button>
     <p class="small muted" style="margin-top:12px">Bookmarks and watched threads live in your <a href="dashboard.html" style="color:var(--brand);font-weight:700">dashboard</a>.</p></div>
    ${related.length?`<div class="card side-card"><h3>Related in ${cat.name}</h3>${related.map(r=>`<div class="rank-row"><div style="flex:1"><a href="thread.html?id=${r.id}"><b>${esc(r.title)}</b></a><div class="small muted">${r.replyCount} replies · ${esc(r.time)}</div></div></div>`).join("")}</div>`:""}
    ${topMembersCard()}
   </aside></div></div>`;

  $$(".like-btn").forEach(b=>b.addEventListener("click",()=>{
    if(!requireLogin("like posts"))return;
    const l=store.get("likes",{}),k=b.dataset.key;
    if(l[k])delete l[k];else l[k]=true;
    store.set("likes",l);pageThread();
    toast(l[k]?"Liked ♥ Thanks for encouraging good answers":"Like removed");
  }));
  $$(".share-btn").forEach(b=>b.addEventListener("click",async()=>{
    const url=location.href;
    try{await navigator.clipboard.writeText(url);toast("Thread link copied 🔗")}catch(e){toast(url)}
  }));
  $$(".report-btn").forEach(b=>b.addEventListener("click",()=>{
    if(!requireLogin("report posts"))return;
    modal(`<h3>Report this post</h3><p class="muted">Moderators review reports within a few hours. What is wrong?</p>
    <form id="reportForm"><label>Reason</label><select name="reason"><option>Spam or advertising</option><option>Harassment or unkindness</option><option>Off-topic</option><option>Private information shared</option><option>Other</option></select>
    <label>Details (optional)</label><textarea name="details" rows="3"></textarea>
    <div style="display:flex;gap:10px;margin-top:16px"><button class="btn danger" type="submit">Send report</button><button class="btn ghost" type="button" onclick="document.querySelector('.modal-bg').classList.remove('open')">Cancel</button></div></form>`);
    $("#reportForm").addEventListener("submit",e=>{e.preventDefault();closeModal();toast("Report sent — a moderator will review it. Thank you ⚑")});
  }));
  $$(".reply-btn").forEach(b=>b.addEventListener("click",()=>{
    const ta=$("#replyForm textarea");
    if(ta){ta.focus();ta.value="@"+b.dataset.name.split(" ")[0]+" ";ta.scrollIntoView({behavior:"smooth",block:"center"})}
    else requireLogin("reply");
  }));
  $$(".solve-btn").forEach(b=>b.addEventListener("click",()=>{
    const mine=store.get("myThreads",[]);
    const mt=mine.find(x=>x.id===t.id);
    if(mt){mt.solved=true;store.set("myThreads",mine)}
    const reps=store.get("myReplies",{});
    toast("Marked as solution ✓ The helper earned reputation");pageThread();
  }));
  $("#bmBtn").addEventListener("click",()=>{
    if(!requireLogin("bookmark threads"))return;
    let bm=bookmarks();
    if(bm.includes(t.id)){bm=bm.filter(x=>x!==t.id);toast("Bookmark removed")}else{bm.push(t.id);toast("Bookmarked ★ Find it in your dashboard")}
    store.set("bookmarks",bm);pageThread();
  });
  $("#watchBtn").addEventListener("click",()=>{
    if(!requireLogin("watch threads"))return;
    let w=watched();
    if(w.includes(t.id)){w=w.filter(x=>x!==t.id);toast("No longer watching this thread")}else{w.push(t.id);toast("Watching 🔔 You will be notified of new replies")}
    store.set("watched",w);pageThread();
  });
  const rf=$("#replyForm");
  if(rf){
    $("#previewBtn").addEventListener("click",()=>{
      const v=rf.elements.namedItem("body").value.trim();
      $("#previewBox").innerHTML=v?`<div class="card" style="margin-top:14px;background:var(--surface2)"><b>Preview</b><p>${esc(v)}</p></div>`:"";
      if(!v)toast("Write something first, then preview");
    });
    rf.addEventListener("submit",e=>{
      e.preventDefault();
      const v=rf.elements.namedItem("body").value.trim();
      if(v.length<10){$("#replyErr").style.display="block";return}
      const reps=store.get("myReplies",{});
      reps[t.id]=reps[t.id]||[];
      reps[t.id].push({id:"r"+Date.now(),author:u.id,time:"Just now",likes:0,body:v});
      store.set("myReplies",reps);
      toast("Reply posted 🎉");pageThread();
      setTimeout(()=>$("#replies").lastElementChild?.scrollIntoView({behavior:"smooth"}),60);
    });
  }
}

function pageNewThread(){
  const u=currentUser();
  if(!u){$("#app").innerHTML=`<div class="wrap"><div class="empty card" style="margin-top:44px"><h2>Sign in to start a thread</h2>
   <p>48,000+ members are ready to help. Creating your free account takes under a minute.</p>
   <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn" href="signup.html">Create free account</a><a class="btn ghost" href="login.html">Sign in</a></div></div></div>`;return}
  const preCat=params.get("cat")||"tech";
  $("#app").innerHTML=`<div class="wrap" style="max-width:820px">
   <div class="page-head"><h1>Start a new thread</h1><p class="muted">A clear title and a little context get you better answers, faster. Average first reply: 42 minutes.</p></div>
   <form class="card" id="ntForm" novalidate>
    <label>Category</label><select name="cat">${D.categories.map(c=>`<option value="${c.id}" ${c.id===preCat?"selected":""}>${c.icon} ${c.name}</option>`).join("")}</select>
    <label>Thread type</label>
    <div class="pills" id="typePills">${["Question","Discussion","Guide","Showcase"].map((p,i)=>`<button type="button" class="pill ${i===0?"on":""}" data-p="${p}">${p}</button>`).join("")}</div>
    <label>Title</label><input type="text" name="title" placeholder="e.g. How do I price my first freelance project?" maxlength="140">
    <div class="field-err" id="titleErr">Give your thread a title of at least 12 characters — specific titles get better answers.</div>
    <label>Your post</label><textarea name="body" rows="8" placeholder="What are you trying to do? What have you tried? What does success look like?"></textarea>
    <div class="field-err" id="bodyErr">Please write at least 40 characters so members have enough context to help.</div>
    <label>Tags <span class="muted">(comma separated, up to 5)</span></label><input type="text" name="tags" placeholder="freelance, pricing, clients">
    <div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap"><button class="btn amber" type="submit">Publish thread</button>
    <button class="btn ghost" type="button" id="draftBtn">Save draft</button><a class="btn ghost" href="forums.html">Cancel</a></div>
    <p class="small muted" style="margin-top:14px">By posting you agree to the <a href="guidelines.html" style="color:var(--brand);font-weight:700">community guidelines</a>. Be kind, stay on topic, no private information.</p>
   </form></div>`;
  let prefix="Question";
  $$("#typePills .pill").forEach(b=>b.addEventListener("click",()=>{$$("#typePills .pill").forEach(x=>x.classList.remove("on"));b.classList.add("on");prefix=b.dataset.p}));
  const draft=store.get("draft",null);
  if(draft){const f=$("#ntForm");f.elements.namedItem("title").value=draft.title||"";f.elements.namedItem("body").value=draft.body||"";f.elements.namedItem("tags").value=draft.tags||"";f.elements.namedItem("cat").value=draft.cat||preCat;toast("Draft restored 📝")}
  $("#draftBtn").addEventListener("click",()=>{
    const f=$("#ntForm");
    store.set("draft",{title:f.elements.namedItem("title").value,body:f.elements.namedItem("body").value,tags:f.elements.namedItem("tags").value,cat:f.elements.namedItem("cat").value});
    toast("Draft saved 📝 It will be here when you return");
  });
  $("#ntForm").addEventListener("submit",e=>{
    e.preventDefault();const f=e.target;
    const title=f.elements.namedItem("title").value.trim(),body=f.elements.namedItem("body").value.trim();
    $("#titleErr").style.display=title.length>=12?"none":"block";
    $("#bodyErr").style.display=body.length>=40?"none":"block";
    if(title.length<12||body.length<40){toast("A little more detail, please");return}
    const tags=f.elements.namedItem("tags").value.split(",").map(s=>s.trim().toLowerCase().replace(/\s+/g,"-")).filter(Boolean).slice(0,5);
    const t={id:"u"+Date.now(),cat:f.elements.namedItem("cat").value,prefix,title,author:u.id,time:"Just now",views:1,likes:0,pinned:false,solved:false,hot:false,tags,body};
    const mine=store.get("myThreads",[]);mine.unshift(t);store.set("myThreads",mine);
    localStorage.removeItem("ts_draft");
    toast("Thread published 🎉");
    location.href="thread.html?id="+t.id;
  });
}

function pageMembers(){
  $("#app").innerHTML=`<div class="wrap"><div class="page-head"><h1>Members</h1>
  <p class="muted">48,210 members strong. These are some of the people who keep the square helpful.</p></div>
  <div class="toolbar"><div class="grow"><input type="search" id="mSearch" placeholder="Search by name, handle or expertise…"></div>
  <select id="mSort" style="width:auto"><option value="solutions">Most solutions</option><option value="posts">Most posts</option><option value="likes">Most liked</option><option value="name">Name A–Z</option></select></div>
  <div class="grid two" id="memberGrid"></div></div>`;
  function render(){
    const q=$("#mSearch").value.toLowerCase(),mode=$("#mSort").value;
    let list=D.members.filter(m=>(m.name+" "+m.handle+" "+m.title+" "+m.bio).toLowerCase().includes(q));
    list.sort((a,b)=>mode==="name"?a.name.localeCompare(b.name):b[mode]-a[mode]);
    $("#memberGrid").innerHTML=list.length?list.map(m=>`<div class="card member-card">
     <a href="member.html?id=${m.id}"><img class="avatar lg" src="${m.avatar}" alt="${esc(m.name)}"></a>
     <h3 style="margin-bottom:2px"><a href="member.html?id=${m.id}">${esc(m.name)}</a></h3>
     <div class="small muted">${esc(m.handle)} · ${esc(m.title)}</div>
     <div style="margin:10px 0"><span class="chip">${esc(m.role)}</span> ${m.badges.map(b=>`<span class="chip guide">${esc(b)}</span>`).join(" ")}</div>
     <div class="cat-meta" style="justify-content:center"><span><b>${m.posts.toLocaleString()}</b> posts</span><span><b>${m.solutions.toLocaleString()}</b> solutions</span><span><b>${m.likes.toLocaleString()}</b> likes</span></div>
     <div style="display:flex;gap:8px;justify-content:center;margin-top:14px"><a class="btn small" href="member.html?id=${m.id}">View profile</a>
     <button class="act follow-btn" data-id="${m.id}">${store.get("following",[]).includes(m.id)?"✓ Following":"+ Follow"}</button></div></div>`).join("")
     :`<div class="empty card"><h3>No members match “${esc(q)}”</h3></div>`;
    $$(".follow-btn").forEach(b=>b.addEventListener("click",()=>{
      if(!requireLogin("follow members"))return;
      let f=store.get("following",[]);
      if(f.includes(b.dataset.id)){f=f.filter(x=>x!==b.dataset.id);toast("Unfollowed")}else{f.push(b.dataset.id);toast("Following ✓ Their new threads will appear in your dashboard")}
      store.set("following",f);render();
    }));
  }
  $("#mSearch").addEventListener("input",render);$("#mSort").addEventListener("change",render);render();
}

function pageMember(){
  const m=memberById(params.get("id"));
  const threads=allThreads().filter(t=>t.author===m.id);
  const following=store.get("following",[]).includes(m.id);
  $("#app").innerHTML=`<div class="wrap">
   <p class="breadcrumb"><a href="index.html">Home</a> › <a href="members.html">Members</a> › ${esc(m.name)}</p>
   <div class="card" style="display:flex;gap:22px;flex-wrap:wrap;align-items:center;margin-bottom:22px">
    <img class="avatar lg" src="${m.avatar}" alt="${esc(m.name)}" style="width:110px;height:110px">
    <div style="flex:1;min-width:240px"><h1 style="font-size:2rem;margin-bottom:2px">${esc(m.name)}</h1>
    <div class="muted">${esc(m.handle)} · ${esc(m.title)} · Joined ${esc(m.joined)}</div>
    <p style="max-width:36rem">${esc(m.bio)}</p>
    <div>${m.badges.map(b=>`<span class="chip guide">${esc(b)}</span>`).join(" ")} <span class="chip">${esc(m.role)}</span></div></div>
    <button class="btn" id="followBtn">${following?"✓ Following":"+ Follow"}</button></div>
   <div class="kpi">
    <div class="card"><b>${m.posts.toLocaleString()}</b><span class="muted">posts</span></div>
    <div class="card"><b>${m.solutions.toLocaleString()}</b><span class="muted">solutions</span></div>
    <div class="card"><b>${m.likes.toLocaleString()}</b><span class="muted">likes received</span></div>
    <div class="card"><b>${threads.length}</b><span class="muted">threads shown</span></div></div>
   <h2>Threads by ${esc(m.name.split(" ")[0])}</h2>
   ${threads.length?threads.map(threadRow).join(""):`<div class="empty card"><p>No threads yet — ${esc(m.name.split(" ")[0])} mostly replies and helps in other people's threads.</p></div>`}
  </div>`;
  $("#followBtn").addEventListener("click",()=>{
    if(!requireLogin("follow members"))return;
    let f=store.get("following",[]);
    if(f.includes(m.id)){f=f.filter(x=>x!==m.id);toast("Unfollowed "+m.name)}else{f.push(m.id);toast("Following "+m.name+" ✓")}
    store.set("following",f);pageMember();
  });
}

function pageSearch(){
  const q0=params.get("q")||"";
  $("#app").innerHTML=`<div class="wrap"><div class="page-head"><h1>Search TalkSquare</h1>
  <p class="muted">Search thread titles, posts, tags and members across every category.</p></div>
  <div class="toolbar"><div class="grow"><input type="search" id="sInput" value="${esc(q0)}" placeholder="Try “pricing”, “git”, “exams”, “dark mode”…"></div>
  <select id="sCat" style="width:auto"><option value="">All categories</option>${D.categories.map(c=>`<option value="${c.id}">${c.name}</option>`).join("")}</select>
  <select id="sSort" style="width:auto"><option value="recent">Latest activity</option><option value="replies">Most replies</option><option value="views">Most views</option><option value="likes">Most liked</option></select></div>
  <div class="pills" style="margin-bottom:18px">${["freelance","pricing","git","portfolio","study","remote-work","photography","habits"].map(t=>`<button class="pill tag-pill" data-t="${t}">#${t}</button>`).join("")}</div>
  <p class="muted" id="sCount"></p><div id="sResults"></div><div id="sMembers"></div></div>`;
  function render(){
    const q=$("#sInput").value.trim().toLowerCase(),cat=$("#sCat").value;
    let list=allThreads();
    if(cat)list=list.filter(t=>t.cat===cat);
    if(q)list=list.filter(t=>(t.title+" "+t.body+" "+(t.tags||[]).join(" ")+" "+memberById(t.author).name).toLowerCase().includes(q));
    list=sortThreads(list,$("#sSort").value);
    $("#sCount").textContent=q?`${list.length} thread${list.length===1?"":"s"} matching “${q}”`:`Showing ${list.length} active threads`;
    $("#sResults").innerHTML=list.length?list.map(threadRow).join("")
      :`<div class="empty card"><h3>No threads found</h3><p>Try different words — or ask the question yourself, someone here knows.</p><a class="btn" href="new-thread.html">Start a thread</a></div>`;
    const mem=q?D.members.filter(m=>(m.name+" "+m.handle+" "+m.title).toLowerCase().includes(q)):[];
    $("#sMembers").innerHTML=mem.length?`<h2 style="margin-top:28px">Members</h2><div class="grid two">${mem.map(m=>`
      <div class="card" style="display:flex;gap:14px;align-items:center"><img class="avatar" src="${m.avatar}" alt="${esc(m.name)}">
      <div style="flex:1"><a href="member.html?id=${m.id}"><b>${esc(m.name)}</b></a><div class="small muted">${esc(m.handle)} · ${esc(m.title)}</div></div>
      <a class="btn small ghost" href="member.html?id=${m.id}">Profile</a></div>`).join("")}</div>`:"";
  }
  ["sInput"].forEach(id=>$("#"+id).addEventListener("input",render));
  ["sCat","sSort"].forEach(id=>$("#"+id).addEventListener("change",render));
  $$(".tag-pill").forEach(b=>b.addEventListener("click",()=>{$("#sInput").value=b.dataset.t;render()}));
  render();
}

function pageDashboard(){
  const u=currentUser();
  if(!u){location.href="login.html";return}
  const tab=params.get("tab")||"overview";
  const threads=allThreads();
  const myThreads=threads.filter(t=>t.author===u.id);
  const myReplies=store.get("myReplies",{});
  const myReplyList=Object.entries(myReplies).flatMap(([tid,rs])=>rs.filter(r=>r.author===u.id).map(r=>({tid,...r})));
  const bm=threads.filter(t=>bookmarks().includes(t.id));
  const wt=threads.filter(t=>watched().includes(t.id));
  const notifs=notifications();
  const following=D.members.filter(m=>store.get("following",[]).includes(m.id));
  const tabs=[["overview","Overview"],["threads","My threads"],["replies","My replies"],["bookmarks","Bookmarks"],["watched","Watched"],["notifications",`Notifications${notifs.some(n=>!n.read)?" •":""}`],["settings","Settings"]];
  let body="";
  if(tab==="overview"){
    body=`<div class="kpi">
     <div class="card"><b>${myThreads.length}</b><span class="muted">threads started</span></div>
     <div class="card"><b>${myReplyList.length}</b><span class="muted">replies posted</span></div>
     <div class="card"><b>${bm.length}</b><span class="muted">bookmarks</span></div>
     <div class="card"><b>${wt.length}</b><span class="muted">watched threads</span></div></div>
     <div class="layout"><div><h2>Jump back in</h2>
     ${(wt.length?wt:threads.slice(0,3)).map(threadRow).join("")}
     <a class="btn amber" href="new-thread.html">+ Start a new thread</a></div>
     <aside><div class="card side-card"><h3>People you follow</h3>
     ${following.length?following.map(m=>`<div class="rank-row"><img class="avatar sm" src="${m.avatar}" alt=""><div style="flex:1"><a href="member.html?id=${m.id}"><b>${esc(m.name)}</b></a><div class="small muted">${esc(m.title)}</div></div></div>`).join(""):'<p class="muted small">Follow members from the <a href="members.html" style="color:var(--brand);font-weight:700">members page</a> to see their threads here.</p>'}
     </div>${topMembersCard()}</aside></div>`;
  }else if(tab==="threads"){
    body=myThreads.length?myThreads.map(threadRow).join("")+`<a class="btn amber" href="new-thread.html">+ Start another thread</a>`
      :`<div class="empty card"><h3>No threads yet</h3><p>Ask your first question — the average first reply takes 42 minutes.</p><a class="btn" href="new-thread.html">Start a thread</a></div>`;
  }else if(tab==="replies"){
    body=myReplyList.length?myReplyList.map(r=>{const t=threadById(r.tid);return `<div class="card" style="margin-bottom:12px">
      <div class="small muted">In <a href="thread.html?id=${r.tid}" style="color:var(--brand);font-weight:700">${esc(t?t.title:"a thread")}</a> · ${esc(r.time)}</div>
      <p>${esc(r.body)}</p><a class="btn small ghost" href="thread.html?id=${r.tid}">Open thread →</a></div>`}).join("")
      :`<div class="empty card"><h3>No replies yet</h3><p>Find a question you can help with.</p><a class="btn" href="search.html">Browse threads</a></div>`;
  }else if(tab==="bookmarks"){
    body=bm.length?bm.map(threadRow).join(""):`<div class="empty card"><h3>No bookmarks yet</h3><p>Tap “Bookmark thread” on any thread to save it here.</p><a class="btn" href="forums.html">Browse categories</a></div>`;
  }else if(tab==="watched"){
    body=wt.length?wt.map(threadRow).join(""):`<div class="empty card"><h3>Not watching any threads</h3><p>Watch a thread to be notified of every new reply.</p><a class="btn" href="search.html">Find threads</a></div>`;
  }else if(tab==="notifications"){
    body=`<div class="card">${notifs.map(n=>`<div class="notif"><span class="dot ${n.read?"read":""}"></span>
     <div style="flex:1"><a href="${n.link}">${esc(n.text)}</a><div class="small muted">${esc(n.time)}</div></div>
     ${n.read?"":`<button class="act read-btn" data-id="${n.id}">Mark read</button>`}</div>`).join("")}
     <button class="btn ghost small" id="readAll" style="margin-top:14px">Mark all as read</button></div>`;
  }else if(tab==="settings"){
    const prefs=store.get("prefs",{emailDigest:true,replyAlerts:true,showOnline:true});
    body=`<form class="card" id="settingsForm" style="max-width:640px"><h3>Profile</h3>
     <label>Display name</label><input type="text" name="name" value="${esc(u.name)}">
     <label>Headline</label><input type="text" name="title" value="${esc(u.title||"")}" placeholder="e.g. Freelance designer, Dhaka">
     <label>About you</label><textarea name="bio" rows="3" placeholder="What do you work on? What can you help others with?">${esc(u.bio||"")}</textarea>
     <h3 style="margin-top:24px">Notifications</h3>
     <label style="font-weight:400"><input type="checkbox" name="replyAlerts" ${prefs.replyAlerts?"checked":""}> Notify me of replies to watched threads</label>
     <label style="font-weight:400"><input type="checkbox" name="emailDigest" ${prefs.emailDigest?"checked":""}> Send the Sunday Square weekly digest</label>
     <label style="font-weight:400"><input type="checkbox" name="showOnline" ${prefs.showOnline?"checked":""}> Show me in the online members list</label>
     <div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap"><button class="btn" type="submit">Save settings</button>
     <button class="btn ghost" type="button" id="logoutBtn">Sign out</button></div></form>`;
  }
  $("#app").innerHTML=`<div class="wrap"><div class="page-head" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">
   <img class="avatar lg" src="images/avatar-aria.jpg" alt="${esc(u.name)}">
   <div style="flex:1"><h1 style="font-size:1.9rem;margin-bottom:2px">Hello, ${esc(u.name.split(" ")[0])} 👋</h1>
   <p class="muted" style="margin:0">@${esc(u.handle)} · Member since Dec 2026 · <span class="chip guide">New Member</span></p></div>
   <a class="btn amber" href="new-thread.html">+ New Thread</a></div>
   <div class="tabs">${tabs.map(t=>`<a class="pill ${tab===t[0]?"on":""}" href="dashboard.html?tab=${t[0]}">${t[1]}</a>`).join("")}</div>
   ${body}</div>`;
  $$(".read-btn").forEach(b=>b.addEventListener("click",()=>{
    const ns=notifications().map(n=>n.id===b.dataset.id?{...n,read:true}:n);
    store.set("notifications",ns);pageDashboard();
  }));
  $("#readAll")?.addEventListener("click",()=>{store.set("notifications",notifications().map(n=>({...n,read:true})));toast("All notifications marked read ✓");pageDashboard()});
  const sf=$("#settingsForm");
  if(sf){
    sf.addEventListener("submit",e=>{
      e.preventDefault();
      const list=users().map(x=>x.email===u.email?{...x,name:sf.elements.namedItem("name").value.trim()||x.name,title:sf.elements.namedItem("title").value.trim(),bio:sf.elements.namedItem("bio").value.trim()}:x);
      store.set("users",list);
      store.set("prefs",{replyAlerts:sf.elements.namedItem("replyAlerts").checked,emailDigest:sf.elements.namedItem("emailDigest").checked,showOnline:sf.elements.namedItem("showOnline").checked});
      toast("Settings saved ✓");pageDashboard();
    });
    $("#logoutBtn").addEventListener("click",()=>{localStorage.removeItem("ts_session");toast("Signed out — see you soon 👋");location.href="index.html"});
  }
}

/* ---------- auth ---------- */
function authShell(title,sub,formHtml,alt){
  $("#app").innerHTML=`<div class="auth-wrap"><div class="card" style="padding:30px">
   <div style="text-align:center;margin-bottom:8px"><span class="logo-mark" style="display:inline-grid;width:52px;height:52px;font-size:1.5rem">💬</span></div>
   <h1 style="font-size:1.7rem;text-align:center">${title}</h1><p class="muted" style="text-align:center">${sub}</p>
   ${formHtml}<p class="small muted" style="text-align:center;margin-top:18px">${alt}</p></div></div>`;
}
function pageLogin(){
  authShell("Welcome back","Sign in to post, bookmark and watch threads.",`
   <form id="loginForm" novalidate>
    <label>Email</label><input type="email" name="email" placeholder="you@example.com" autocomplete="email">
    <label>Password</label><input type="password" name="password" placeholder="Your password" autocomplete="current-password">
    <div class="field-err" id="loginErr"></div>
    <button class="btn" style="width:100%;justify-content:center;margin-top:20px" type="submit">Sign in</button>
    <p class="small" style="text-align:right;margin-top:10px"><a href="forgot.html" style="color:var(--brand);font-weight:700">Forgot password?</a></p>
   </form>`,'New to TalkSquare? <a href="signup.html" style="color:var(--brand);font-weight:700">Create a free account</a>');
  $("#loginForm").addEventListener("submit",e=>{
    e.preventDefault();const f=e.target,err=$("#loginErr");
    const email=f.elements.namedItem("email").value.trim().toLowerCase(),pw=f.elements.namedItem("password").value;
    const u=users().find(x=>x.email===email);
    if(!u||u.pw!==hash(pw)){err.textContent="That email and password do not match an account. Check them, or create a free account.";err.style.display="block";return}
    store.set("session",email);toast("Welcome back, "+u.name.split(" ")[0]+" 👋");location.href="dashboard.html";
  });
}
function pageSignup(){
  authShell("Join TalkSquare","Free forever. Ask questions, share answers, earn your first badge.",`
   <form id="signupForm" novalidate>
    <label>Full name</label><input type="text" name="name" placeholder="e.g. Tamim Hasan" autocomplete="name">
    <label>Username</label><input type="text" name="handle" placeholder="e.g. tamim_builds" autocomplete="username">
    <label>Email</label><input type="email" name="email" placeholder="you@example.com" autocomplete="email">
    <label>Password</label><input type="password" name="password" placeholder="At least 8 characters" autocomplete="new-password">
    <div class="field-err" id="signupErr"></div>
    <button class="btn amber" style="width:100%;justify-content:center;margin-top:20px" type="submit">Create free account</button>
    <p class="small muted" style="text-align:center;margin-top:12px">By joining you agree to the <a href="guidelines.html" style="color:var(--brand);font-weight:700">community guidelines</a>.</p>
   </form>`,'Already a member? <a href="login.html" style="color:var(--brand);font-weight:700">Sign in</a>');
  $("#signupForm").addEventListener("submit",e=>{
    e.preventDefault();const f=e.target,err=$("#signupErr");
    const name=f.elements.namedItem("name").value.trim(),handle=f.elements.namedItem("handle").value.trim().toLowerCase().replace(/[^a-z0-9_]/g,""),
          email=f.elements.namedItem("email").value.trim().toLowerCase(),pw=f.elements.namedItem("password").value;
    const fail=m=>{err.textContent=m;err.style.display="block"};
    if(name.length<2)return fail("Please enter your name.");
    if(handle.length<3)return fail("Choose a username of at least 3 characters (letters, numbers, underscores).");
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return fail("Please enter a valid email address.");
    if(pw.length<8)return fail("Your password needs at least 8 characters.");
    const list=users();
    if(list.some(x=>x.email===email))return fail("An account with this email already exists — try signing in.");
    if(list.some(x=>x.handle===handle))return fail("That username is taken — try another.");
    list.push({id:"u_"+handle,name,handle,email,pw:hash(pw),title:"",bio:""});
    store.set("users",list);store.set("session",email);
    toast("Welcome to TalkSquare, "+name.split(" ")[0]+" 🎉");
    location.href="dashboard.html";
  });
}
function pageForgot(){
  authShell("Reset your password","Enter your account email and we will send a reset link.",`
   <form id="forgotForm" novalidate>
    <label>Email</label><input type="email" name="email" placeholder="you@example.com" autocomplete="email">
    <div class="field-err" id="forgotErr"></div>
    <button class="btn" style="width:100%;justify-content:center;margin-top:20px" type="submit">Send reset link</button>
   </form>`,'Remembered it? <a href="login.html" style="color:var(--brand);font-weight:700">Back to sign in</a>');
  $("#forgotForm").addEventListener("submit",e=>{
    e.preventDefault();const email=e.target.email.value.trim().toLowerCase(),err=$("#forgotErr");
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){err.textContent="Please enter a valid email address.";err.style.display="block";return}
    $("#app").innerHTML=`<div class="auth-wrap"><div class="card" style="padding:30px;text-align:center">
     <div style="font-size:2.6rem">✉️</div><h1 style="font-size:1.6rem">Check your inbox</h1>
     <p class="muted">If an account exists for <b>${esc(email)}</b>, a password reset link is on its way. It expires in 60 minutes.</p>
     <a class="btn" href="login.html">Back to sign in</a></div></div>`;
    toast("Reset link sent ✉️");
  });
}

/* ---------- static pages ---------- */
function pageAbout(){
  $("#app").innerHTML=`<div class="wrap">
   <div class="page-head"><h1>About TalkSquare</h1><p class="muted" style="max-width:42rem">TalkSquare began in 2019 as a small study group that outgrew its group chat. Today 48,210 members across eight categories ask questions, share hard-won experience, and mark the answers that actually helped — so the next person finds them in seconds.</p></div>
   <img src="images/community.jpg" alt="TalkSquare members at a community meetup" style="border-radius:20px;aspect-ratio:21/9;object-fit:cover;width:100%;margin:18px 0 30px">
   <div class="kpi"><div class="card"><b>48,210</b><span class="muted">members</span></div><div class="card"><b>91,845</b><span class="muted">threads</span></div>
   <div class="card"><b>31,402</b><span class="muted">solutions marked</span></div><div class="card"><b>42 min</b><span class="muted">average first reply</span></div></div>
   <div class="grid two">
    <div class="card"><h3>💬 Questions first</h3><p class="muted">Every category is built around asking well: clear titles, prefixes that set expectations, and solutions pinned where future readers need them.</p></div>
    <div class="card"><h3>🤝 Kind by default</h3><p class="muted">Moderators and experienced members keep threads welcoming. Beginners get patience; experts get interesting problems.</p></div>
    <div class="card"><h3>🏆 Helpfulness is visible</h3><p class="muted">Reputation and badges reward answers that solve problems, not just posting often. Top helpers are celebrated every week.</p></div>
    <div class="card"><h3>🌍 Open to everyone</h3><p class="muted">Reading is open without an account, joining is free, and there are no ads and no paid tiers — the community is the product.</p></div>
   </div>
   <div class="card" style="margin-top:22px;display:flex;gap:20px;align-items:center;flex-wrap:wrap">
    <img src="images/workspace.jpg" alt="Members working together" style="width:220px;height:140px;object-fit:cover;border-radius:14px">
    <div style="flex:1;min-width:240px"><h2 style="font-size:1.5rem">Come say hello</h2><p class="muted">Introduce yourself in the welcome thread and tell us what you are working on.</p></div>
    <a class="btn" href="signup.html">Join free</a></div></div>`;
}
function pageContact(){
  $("#app").innerHTML=`<div class="wrap" style="max-width:820px"><div class="page-head"><h1>Contact us</h1>
  <p class="muted">Account trouble, moderation appeals, partnerships or press — we reply within two working days.</p></div>
  <div class="grid two" style="margin-bottom:22px">
   <div class="card"><h3>✉️ Email</h3><p class="muted">hello@talksquare.community<br>support@talksquare.community</p></div>
   <div class="card"><h3>🛟 Fastest help</h3><p class="muted">Most account questions are answered in the <a href="forum.html?cat=help" style="color:var(--brand);font-weight:700">Help Desk</a> within a few hours.</p></div>
  </div>
  <form class="card" id="contactForm" novalidate>
   <label>Your name</label><input type="text" name="name" placeholder="Full name">
   <label>Email</label><input type="email" name="email" placeholder="you@example.com">
   <label>Topic</label><select name="topic"><option>Account help</option><option>Moderation appeal</option><option>Partnership</option><option>Press</option><option>Something else</option></select>
   <label>Message</label><textarea name="message" rows="5" placeholder="How can we help?"></textarea>
   <div class="field-err" id="contactErr"></div>
   <button class="btn" style="margin-top:18px" type="submit">Send message</button></form></div>`;
  $("#contactForm").addEventListener("submit",e=>{
    e.preventDefault();const f=e.target,err=$("#contactErr");
    if(f.elements.namedItem("name").value.trim().length<2||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.elements.namedItem("email").value.trim())||f.elements.namedItem("message").value.trim().length<10){
      err.textContent="Please add your name, a valid email, and a message of at least 10 characters.";err.style.display="block";return}
    const msgs=store.get("contactMsgs",[]);msgs.push({name:f.elements.namedItem("name").value,topic:f.elements.namedItem("topic").value,at:Date.now()});store.set("contactMsgs",msgs);
    f.reset();err.style.display="none";toast("Message sent ✉️ We reply within two working days");
  });
}
function pageFaq(){
  $("#app").innerHTML=`<div class="wrap" style="max-width:820px"><div class="page-head"><h1>Frequently asked questions</h1>
  <p class="muted">Everything about threads, solutions, reputation and your account.</p></div>
  <div class="toolbar"><div class="grow"><input type="search" id="faqSearch" placeholder="Search questions…"></div></div>
  <div id="faqList"></div>
  <div class="card" style="text-align:center;margin-top:22px"><h3>Still stuck?</h3><p class="muted">Ask in the Help Desk — staff and experienced members answer there.</p>
  <a class="btn" href="forum.html?cat=help">Open Help Desk</a></div></div>`;
  function render(){
    const q=$("#faqSearch").value.toLowerCase();
    const list=D.faqs.filter(f=>(f.q+" "+f.a).toLowerCase().includes(q));
    $("#faqList").innerHTML=list.length?list.map(f=>`<div class="faq-item"><button class="faq-q">${esc(f.q)}<span>＋</span></button><div class="faq-a">${esc(f.a)}</div></div>`).join("")
      :`<div class="empty card"><h3>No matching questions</h3></div>`;
    $$(".faq-q").forEach(b=>b.addEventListener("click",()=>{
      const item=b.parentElement,open=item.classList.contains("open");
      $$(".faq-item").forEach(x=>{x.classList.remove("open");x.querySelector(".faq-q span").textContent="＋"});
      if(!open){item.classList.add("open");b.querySelector("span").textContent="－"}
    }));
  }
  $("#faqSearch").addEventListener("input",render);render();
}
function pageGuidelines(){
  const rules=[
   ["Be kind, assume good faith","Disagree with ideas, never attack people. Beginners are future experts — treat them that way."],
   ["Search before you post","Your question may already have a marked solution. Searching first gets you an answer in seconds and keeps threads focused."],
   ["Write titles that help","“Pricing help?” helps nobody. “How do I price my first freelance website?” gets the right people into your thread."],
   ["Stay on topic","Each category has a purpose. Moderators may move threads to a better-fitting room — that is help, not punishment."],
   ["No spam or self-promotion dumps","Sharing your work in Showcase is welcome. Dropping links without context is not."],
   ["Protect privacy","Never post anyone's private information — addresses, phone numbers, private messages — including your own."],
   ["Mark solutions","If a reply solved your problem, mark it. It thanks the helper and saves the next reader hours."],
   ["Report, don't retaliate","See something wrong? Use the Report button. Moderators review within a few hours and every report is confidential."]
  ];
  $("#app").innerHTML=`<div class="wrap" style="max-width:860px"><div class="page-head"><h1>Community guidelines</h1>
  <p class="muted" style="max-width:42rem">Eight simple rules keep TalkSquare useful and welcoming for 48,210 members. They apply in every category, thread and reply.</p></div>
  <img src="images/reading.jpg" alt="A quiet corner for reading and thinking" style="border-radius:20px;aspect-ratio:21/8;object-fit:cover;width:100%;margin-bottom:26px">
  ${rules.map((r,i)=>`<div class="card" style="display:flex;gap:16px;margin-bottom:12px"><b style="font-size:1.4rem;color:var(--brand)">${i+1}</b>
   <div><h3 style="margin-bottom:4px">${r[0]}</h3><p class="muted" style="margin:0">${r[1]}</p></div></div>`).join("")}
  <div class="card" style="margin-top:20px"><h3>Moderation & appeals</h3>
  <p class="muted">Moderators can edit, move, close or remove content that breaks these rules. Repeated or serious violations lead to suspension. If you believe a decision was wrong, appeal through the <a href="contact.html" style="color:var(--brand);font-weight:700">contact page</a> within 14 days and a different moderator will review it.</p>
  <a class="btn" href="signup.html">Join TalkSquare</a></div></div>`;
}

/* ---------- boot ---------- */
mountChrome();
({home:pageHome,forums:pageForums,forum:pageForum,thread:pageThread,"new-thread":pageNewThread,members:pageMembers,member:pageMember,search:pageSearch,dashboard:pageDashboard,login:pageLogin,signup:pageSignup,forgot:pageForgot,about:pageAbout,contact:pageContact,faq:pageFaq,guidelines:pageGuidelines}[page]||pageHome)();
})();
