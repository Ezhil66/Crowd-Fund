
const STORAGE_KEY = "cf_projects_v1";
let projects = loadProjects();
let activeProjectId = null;

function loadProjects(){
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : seedProjects();
  } catch { return seedProjects(); }
}
function saveProjects(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(projects)); }


function seedProjects(){
  const now = new Date();
  const in30 = new Date(now.getTime() + 30*24*3600*1000).toISOString().slice(0,10);
  const in20 = new Date(now.getTime() + 20*24*3600*1000).toISOString().slice(0,10);
  return [
    {
      id: crypto.randomUUID(),
      title: "Solar-Powered Backpack",
      desc: "Charge on the go with a sleek, sustainable backpack.",
      goal: 5000,
      raised: 1950,
      backers: 24,
      image: "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?q=80&w=1600&auto=format&fit=crop",
      category: "Technology",
      deadline: in30,
      updates: ["Prototype v2 ready!", "Partnership with local manufacturer announced."]
    },
    {
      id: crypto.randomUUID(),
      title: "Indie Pixel Art Game",
      desc: "A cozy platformer about a fox restoring color to the world.",
      goal: 8000,
      raised: 4125,
      backers: 86,
      image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=1600&auto=format&fit=crop",
      category: "Games",
      deadline: in20,
      updates: ["Soundtrack preview released.", "Level editor alpha build shipped to testers."]
    }
  ];
}


const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const currency = n => `$${Number(n||0).toLocaleString()}`;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

const grid = $("#projectGrid"), emptyState = $("#emptyState");
const statProjects = $("#statProjects"), statBackers = $("#statBackers"), statRaised = $("#statRaised");

function computeStats(){
  const totalProjects = projects.length;
  const totalBackers = projects.reduce((a,p)=>a + (p.backers||0), 0);
  const totalRaised = projects.reduce((a,p)=>a + (p.raised||0), 0);
  statProjects.textContent = totalProjects;
  statBackers.textContent = totalBackers.toLocaleString();
  statRaised.textContent = currency(totalRaised);
}

function renderProjects(list = projects){
  grid.innerHTML = "";
  if (!list.length){ emptyState.style.display = "block"; return; }
  emptyState.style.display = "none";

  list.forEach(p=>{
    const progress = clamp(Math.round((p.raised/p.goal)*100), 0, 100);
    const card = document.createElement("article");
    card.className = "project-card card";
    card.innerHTML = `
      <img class="project-thumb" src="${p.image || 'https://images.unsplash.com/photo-1551434678-e076c223a692?q=80&w=1600&auto=format&fit=crop'}" alt="${p.title}">
      <div class="project-body">
        <div class="project-title">
          <h3 title="${p.title}">${p.title}</h3>
          <span class="badge">${p.category || "General"}</span>
        </div>
        <p class="muted">${p.desc}</p>
        <div class="progress"><div class="bar" style="width:${progress}%"></div></div>
        <div class="meta">
          <span><strong>${currency(p.raised)}</strong> / ${currency(p.goal)}</span>
          <button class="btn ghost viewBtn" data-id="${p.id}">View</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });

 
  $$(".viewBtn", grid).forEach(btn=>{
    btn.addEventListener("click", (e)=>{
      const id = e.currentTarget.dataset.id;
      openProject(id);
    });
  });

  computeStats();
}


$("#sortSelect").addEventListener("change", (e)=>{
  const val = e.target.value;
  let list = [...projects];
  if (val==="goal") list.sort((a,b)=>a.goal-b.goal);
  if (val==="progress") list.sort((a,b)=>(b.raised/b.goal)-(a.raised/a.goal));
  if (val==="recent") list.reverse();
  renderProjects(list);
});

$("#searchInput").addEventListener("input", (e)=>{
  const q = e.target.value.toLowerCase();
  const filtered = projects.filter(p =>
    p.title.toLowerCase().includes(q) ||
    (p.category||"").toLowerCase().includes(q) ||
    p.desc.toLowerCase().includes(q)
  );
  renderProjects(filtered);
});


const createModal = $("#createModal");
$("#newProjectBtn").addEventListener("click", ()=> createModal.showModal());
$("#createFromHero").addEventListener("click", ()=> createModal.showModal());
$("#closeCreate").addEventListener("click", ()=> createModal.close());

$("#createForm").addEventListener("submit", (e)=>{
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  const project = {
    id: crypto.randomUUID(),
    title: data.title.trim(),
    desc: data.desc.trim(),
    goal: Number(data.goal),
    raised: 0,
    backers: 0,
    image: (data.image || "").trim(),
    category: data.category || "General",
    deadline: data.deadline,
    updates: []
  };
  projects.unshift(project);
  saveProjects();
  renderProjects();
  createModal.close();
  e.target.reset();
});


const projectModal = $("#projectModal");
const els = {
  img: $("#detailImg"),
  title: $("#detailTitle"),
  desc: $("#detailDesc"),
  cat: $("#detailCategory"),
  deadline: $("#detailDeadline"),
  bar: $("#detailBar"),
  raised: $("#detailRaised"),
  goal: $("#detailGoal"),
  backers: $("#detailBackers"),
  updates: $("#updateList"),
  amount: $("#payAmount"),
};
$("#closeProject").addEventListener("click", ()=> projectModal.close());

function openProject(id){
  const p = projects.find(x=>x.id===id);
  if (!p) return;
  activeProjectId = id;

  els.img.src = p.image || 'https://images.unsplash.com/photo-1551434678-e076c223a692?q=80&w=1600&auto=format&fit=crop';
  els.title.textContent = p.title;
  els.desc.textContent = p.desc;
  els.cat.textContent = p.category || "General";
  els.deadline.textContent = `Ends: ${p.deadline}`;
  const progress = clamp(Math.round((p.raised/p.goal)*100), 0, 100);
  els.bar.style.width = `${progress}%`;
  els.raised.textContent = currency(p.raised);
  els.goal.textContent = currency(p.goal);
  els.backers.textContent = p.backers;

  els.updates.innerHTML = "";
  (p.updates||[]).forEach(u=>{
    const li = document.createElement("li");
    li.textContent = u;
    els.updates.appendChild(li);
  });

  els.amount.value = "";
  projectModal.showModal();
}

$("#payForm").addEventListener("submit", (e)=>{
  e.preventDefault();
  const amt = Number(els.amount.value);
  if (!activeProjectId || !amt || amt<=0){
    alert("Enter a valid amount.");
    return;
  }
  const btn = $("#payForm button");
  btn.disabled = true; btn.textContent = "Processing…";

  
  setTimeout(()=>{
    const p = projects.find(x=>x.id===activeProjectId);
    if (!p){ btn.disabled=false; btn.textContent="Contribute"; return; }

    p.raised += amt;
    p.backers += 1;
    saveProjects();
    renderProjects();       
    openProject(p.id);      
    alert(`Payment successful! Thank you for backing “${p.title}”.`);
    btn.disabled = false; btn.textContent = "Contribute";
    els.amount.value = "";
  }, 900);
});


$("#updateForm").addEventListener("submit", (e)=>{
  e.preventDefault();
  const text = $("#updateInput").value.trim();
  if (!text) return;
  const p = projects.find(x=>x.id===activeProjectId);
  if (!p) return;
  p.updates.unshift(`${new Date().toLocaleDateString()} — ${text}`);
  saveProjects();
  openProject(p.id);
  $("#updateInput").value = "";
});

/* ---------- Smooth Anchor Scroll ---------- */
$$('a[href^="#"]').forEach(a=>{
  a.addEventListener("click", (e)=>{
    const id = a.getAttribute("href").slice(1);
    const el = document.getElementById(id);
    if (el){
      e.preventDefault();
      el.scrollIntoView({behavior:"smooth", block:"start"});
    }
  });
});


document.getElementById("year").textContent = new Date().getFullYear();
renderProjects();
