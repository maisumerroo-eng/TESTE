/* Doce Vício · cardápio: categorias, busca e página de cada doce (só em /cardapio) */
const lista = document.getElementById("catLista"), catsEl = document.getElementById("cats"),
      busca = document.getElementById("busca"), status = document.getElementById("catStatus");
let catAtual = "tudo";
catsEl.innerHTML = [{id:"tudo",nome:"Tudo"},...CATS].map(c=>{
  const n = c.id==="tudo" ? TOTAL : P.filter(x=>x.cat===c.id).length;
  return `<button type="button" role="tab" data-c="${c.id}" aria-selected="${c.id==="tudo"}">${c.nome} <small>${n}</small></button>`}).join("");
const prodHTML = (x,i) => `<a class="prod" href="#p-${x.id}" data-id="${x.id}" style="--i:${i}">
  <span class="prod__txt"><span class="prod__nome">${esc(nomeCompleto(x))}</span><span class="prod__desc">${esc(x.d)}</span>
  <span class="prod__preco">${x.v?"a partir de ":""}${brl(off(precoBase(x)))}${x.u?`<small>${x.u}</small>`:""}${x.m?`<small>${x.u?"· ":""}${esc(x.m)}</small>`:""}</span></span>
  <span class="prod__foto">${fotoHTML(x)}${x.b?`<span class="prod__tag">${x.b}</span>`:""}</span></a>`;
function render(){
  const q = norm(busca.value.trim()), termos = q.split(/\s+/).filter(Boolean);
  const ok = x => (catAtual==="tudo"||x.cat===catAtual) && termos.every(t=>norm([nomeCompleto(x),x.d,x.m||"",(x.f||[]).join(" "),(x.v||[]).map(v=>v.n).join(" "),CATS.find(c=>c.id===x.cat).nome].join(" ")).includes(t));
  const res = P.filter(ok); let i = 0;
  if(!res.length){
    lista.innerHTML = `<div class="vazio"><b>Nenhum doce com “${esc(busca.value.trim())}”</b>Tente outra palavra:<div class="sug">${["brownie","Nutella","morango","maracujá","panetone"].map(w=>`<button type="button" data-q="${w}">${w}</button>`).join("")}</div></div>`;
  } else {
    lista.innerHTML = CATS.filter(c=>res.some(x=>x.cat===c.id)).map(c=>`<div class="cat-grupo" id="g-${c.id}">
      <h3 class="cat-grupo__t">${c.t} <i>${c.ti}</i></h3>${termos.length?"":`<p class="cat-grupo__d">${c.d}</p>`}
      <div class="prods">${res.filter(x=>x.cat===c.id).map(x=>prodHTML(x,i++)).join("")}</div></div>`).join("");
  }
  status.textContent = termos.length ? `${res.length} ${res.length===1?"doce encontrado":"doces encontrados"} para “${busca.value.trim()}”` : (catAtual==="tudo" ? `${TOTAL} doces em ${CATS.length} categorias` : `${res.length} ${res.length===1?"doce":"doces"} em ${CATS.find(c=>c.id===catAtual).nome}`);
}
function setCat(c, rolar){
  catAtual = c;
  catsEl.querySelectorAll("button").forEach(b=>b.setAttribute("aria-selected", b.dataset.c===c));
  catsEl.querySelector(`[data-c="${c}"]`).scrollIntoView({inline:"center",block:"nearest",behavior:"smooth"});
  render();
  if(!(pp && pp.open)) history.replaceState(history.state,"",location.pathname+location.search+(c==="tudo"?"":"#"+c));
  if(rolar){ const y = lista.getBoundingClientRect().top + scrollY - document.querySelector(".nav").offsetHeight - document.getElementById("catBar").offsetHeight - 12;
    if(rolar==="sempre" || scrollY > y) scrollTo({top:y, behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}); }
}
catsEl.addEventListener("click", e=>{ const b=e.target.closest("button"); if(!b) return; busca.value=""; setCat(b.dataset.c, true); });
busca.addEventListener("input", ()=>{ if(catAtual!=="tudo"){ catAtual="tudo"; catsEl.querySelectorAll("button").forEach(b=>b.setAttribute("aria-selected", b.dataset.c==="tudo")); } render(); });
lista.addEventListener("click", e=>{ const s=e.target.closest("[data-q]"); if(s){ busca.value=s.dataset.q; render(); } });
document.querySelectorAll("[data-cat]").forEach(a=>a.addEventListener("click", e=>{ e.preventDefault(); busca.value=""; setCat(a.dataset.cat,"sempre"); }));
const ajustaNav = () => document.documentElement.style.setProperty("--nav-h", document.querySelector(".nav").offsetHeight+"px");
ajustaNav(); addEventListener("resize", ajustaNav);
render();

/* página do produto: <dialog> com endereço próprio (#p-...), voltar do navegador fecha */
const pp = document.getElementById("pp"), $p = id => document.getElementById(id);
let atual = null, qtd = 1, abertoPorClique = false;
function opcaoAtual(){ const r = pp.querySelector('input[name="opc"]:checked'); return r ? r.value : ""; }
function precoAtual(){ if(atual.v){ const v = atual.v.find(v=>v.n===opcaoAtual()) || atual.v[0]; return v.p; } return atual.p; }
function atualizaPedido(){
  const un = precoAtual(), tot = un*qtd, u = unid(atual);
  $p("ppQtd").textContent = u ? `${qtd} ${u}` : qtd;
  $p("ppPreco").innerHTML = `${brl(off(un))}${atual.u?`<small>${atual.u}</small>`:""}`;
  const op = opcaoAtual(), nome = nomeCompleto(atual) + (op && !atual.v ? ` (sabor ${op})` : op ? ` (${op})` : "");
  const msg = `Olá! Quero encomendar: ${u?`${qtd} ${u} de `:`${qtd}x `}${nome}, ${brl(off(un))}${atual.u||" cada"}. Total: ${brl(off(tot))}.`;
  $p("ppCta").href = wa(msg); $p("ppCta").textContent = `Pedir no WhatsApp · ${brl(off(tot))}`;
}
function abrir(id){
  const x = P.find(p=>p.id===id); if(!x) return false;
  atual = x; qtd = 1;
  const c = CATS.find(c=>c.id===x.cat);
  $p("ppFoto").innerHTML = fotoHTML(x) + (x.b?`<span class="prod__tag">${x.b}</span>`:"") + (x.ilus?`<figcaption>Foto ilustrativa</figcaption>`:"") + (x.img?"":`<figcaption>Foto em breve</figcaption>`);
  $p("ppCat").textContent = `${c.nome}${x.m?` · ${x.m}`:""}`;
  $p("ppNome").textContent = nomeCompleto(x);
  $p("ppDesc").textContent = x.d;
  $p("ppInfo").innerHTML = [x.m, x.sv, x.u?"Vendido por quilo":"", "Retirada na loja"].filter(Boolean).map(t=>`<li>${esc(t)}</li>`).join("");
  const opcs = x.v ? x.v.map(v=>[v.n, `${v.n} · ${brl(off(v.p))}`]) : (x.f||[]).map(f=>[f,f]);
  $p("ppOpc").innerHTML = opcs.length ? `<fieldset><legend>${x.v?"Escolha a opção":"Escolha o sabor"}</legend>${opcs.map(([v,t],i)=>`<label><input type="radio" name="opc" value="${esc(v)}"${i?"":" checked"}><span>${esc(t)}</span></label>`).join("")}</fieldset>` : "";
  const rel = P.filter(p=>p.cat===x.cat && p.id!==x.id).concat(P.filter(p=>p.cat!==x.cat && p.img)).slice(0,3);
  $p("ppRel").innerHTML = rel.map(r=>`<a href="#p-${r.id}" data-id="${r.id}"><span class="prod__foto">${fotoHTML(r,false)}</span>${esc(nomeCompleto(r))}<small>${brl(off(precoBase(r)))}${r.u||""}</small></a>`).join("");
  atualizaPedido();
  if(!pp.open) pp.showModal();
  pp.querySelector(".pp__in").scrollTop = 0;
  return true;
}
$p("ppOpc").addEventListener("change", atualizaPedido);
$p("ppMenos").addEventListener("click", ()=>{ if(qtd>1){ qtd--; atualizaPedido(); } });
$p("ppMais").addEventListener("click", ()=>{ if(qtd<20){ qtd++; atualizaPedido(); } });
const fecharLimpo = () => { if(location.hash.startsWith("#p-")) history.replaceState(null,"",location.pathname+location.search+(catAtual==="tudo"?"":"#"+catAtual)); };
$p("ppFechar").addEventListener("click", ()=>pp.close());
pp.addEventListener("click", e=>{ if(e.target===pp) pp.close(); });           // clique fora fecha
pp.addEventListener("close", ()=>{ if(abertoPorClique && history.state && history.state.pp){ abertoPorClique=false; history.back(); } else fecharLimpo(); });
document.addEventListener("click", e=>{
  const a = e.target.closest("a[data-id]"); if(!a) return;
  e.preventDefault();
  const id = a.dataset.id;
  if(pp.open){ history.replaceState({pp:1},"","#p-"+id); abrir(id); }
  else { history.pushState({pp:1},"","#p-"+id); abertoPorClique = true; abrir(id); }
});
addEventListener("popstate", ()=>{ const h = location.hash; if(h.startsWith("#p-")) abrir(h.slice(3)); else if(pp.open){ abertoPorClique=false; pp.close(); } });
const h0 = location.hash.slice(1);
if(CATS.some(c=>c.id===h0)) setCat(h0,false);                     // vindo da vitrine: /cardapio/#tacas
else if(h0.startsWith("p-")) abrir(h0.slice(2));
