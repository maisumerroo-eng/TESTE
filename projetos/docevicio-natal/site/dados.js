/* Doce Vício · dados e utilidades compartilhados (home e /cardapio) */
const BASE = document.documentElement.dataset.base || "";
/* ===== Configuração ===== */
const WHATS = "5561984475407";
const PROMO_LAST_DAY = "2026-11-24";           // último dia do desconto (horário de Brasília)
const todayBR = new URLSearchParams(location.search).get("data")
  || new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo"}).format(new Date());
const PROMO = todayBR <= PROMO_LAST_DAY;
const DISCOUNT = PROMO ? 0.10 : 0;
if(PROMO) document.title = "Cardápio de Natal · Doce Vício · 10% OFF só hoje";
if(!PROMO){
  document.documentElement.classList.add("no-promo");
  document.querySelectorAll("[data-nopromo]").forEach(el=>el.textContent=el.dataset.nopromo);
  document.querySelectorAll("[data-wa]").forEach(a=>{ if(a.dataset.wa!=="Olá!") a.dataset.wa="Olá! Vi o cardápio de Natal e quero fazer uma encomenda."; });
}

/* ===== Cardápio (preços originais do PDF; o desconto é calculado) =====
   sv = porção. TEMPORÁRIO: estimada pelo peso (cerca de 120 g por pessoa); confirmar com a cliente. */
const MENU = {
  tacas: [
    {n:"Super Brownie", d:"Camadas de Nutella, morangos fresquinhos, mousse cremoso de Ninho e pedaços de brownie.", m:"Em média 1,200 kg", sv:"cerca de 10 pessoas", p:130, img:"taca-super-brownie.jpg", b:"Mais pedida"},
    {n:"Red Velvet", d:"Camadas de bolo Red Velvet macio e fofinho, intercaladas com um delicioso creme branco aveludado.", m:"Em média 1,200 kg", sv:"cerca de 10 pessoas", p:130, img:"taca-red-velvet.jpg"},
    {n:"Brownie com Maracujá", d:"Brownie macio e intenso com mousse de maracujá suave e refrescante. O doce e o azedinho na medida.", m:"Em média 1,200 kg", sv:"cerca de 10 pessoas", p:130, img:"taca-brownie-maracuja.jpg"}
  ],
  tacas2: [
    {n:"Delícia de Abacaxi", k:"Taça", p:115},
    {n:"Bombom de Uva", k:"Taça", p:115},
    {n:"Sagu ao vinho", k:"Taça", p:105}
  ],
  colomba: [
    {n:"Delícia de Abacaxi", k:"Colomba", p:180},
    {n:"Bombom de Uva", k:"Colomba", p:180},
    {n:"Escondidinho de Brownie com maracujá", k:"Colomba", p:185},
    {n:"Red Velvet", k:"Colomba", p:185},
    {n:"Super Brownie", k:"Colomba", p:185},
    {n:"Sagu ao vinho", k:"Colomba", p:185}
  ],
  sagu: [
    {n:"Colomba Sagu ao vinho", s:"aprox. 1,700 kg", p:185},
    {n:"Taça Sagu ao vinho", s:"aprox. 1,200 kg", p:105}
  ],
  sobremesas: [
    {n:"Cheesecake com frutas vermelhas ou goiabada", d:"Cheesecake cremoso com base crocante e uma calda irresistível de morangos ou goiabada.", m:"Em média 2,200 kg", sv:"cerca de 18 pessoas", p:185, img:"cheesecake.jpg"},
    {n:"Pudim Tradicional", d:"Pudim clássico, de textura suave e cremosa, coberto por calda de caramelo dourada.", m:"Pudim médio", sv:"cerca de 8 pessoas", p:75, img:"pudim.jpg"},
    {n:"Pudim com Nutella", d:"Textura suave e cremosa, coberto por Nutella, que deixa o pudim ainda mais saboroso.", m:"Pudim médio", sv:"cerca de 8 pessoas", p:95, img:"pudim-nutella.jpg"},
    {n:"Tiramisù", d:"Um clássico italiano com uma combinação perfeita de sabores e texturas.", m:"Em média 2,200 kg", sv:"cerca de 18 pessoas", p:170, img:"tiramisu.jpg"},
    {n:"Banoffee", d:"Base crocante, doce de leite cremoso, bananas frescas, chantininho, canela e doce de leite crocante.", m:"Em média 2,200 kg", sv:"cerca de 18 pessoas", p:160, img:"banoffee.jpg"}
  ],
  rabanadas: [
    {n:"Tradicional", d:"Açúcar com canela ou Ninho.", m:"Rabanada · por kg", p:85, u:"/kg", img:"rabanada-trad.jpg"},
    {n:"Recheada de Doce de Leite", d:"Douradinha por fora, recheio cremoso de doce de leite por dentro.", m:"Rabanada · por kg", p:95, u:"/kg", img:"rabanada-dl.jpg"},
    {n:"Recheada de Nutella", d:"Recheio generoso de Nutella para quem ama chocolate.", m:"Rabanada · por kg", p:105, u:"/kg", img:"rabanada-nutella.jpg"}
  ],
  bolos: [
    {n:"Bolo Decorado", d:"Massa chocolate ou baunilha. Sugestões: Ninho trufado com Nutella · Ninho trufado com Morango · Creme de Nozes + Ninho trufado com Morango · Delícia de Abacaxi + Côco · Mousse de Maracujá + Côco.", m:"Por kg", sv:"1 kg serve cerca de 8 pessoas", p:85, u:"/kg", img:"bolo-decorado.jpg"},
    {n:"Red Velvet", d:"Camadas de massa aveludada. Recheios: Cream Cheese com frutas vermelhas · Ninho trufado com morango.", m:"Por kg", sv:"1 kg serve cerca de 8 pessoas", p:105, u:"/kg", img:"bolo-redvelvet.jpg"}
  ],
  presentes: [
    {n:"Panetones", d:"Ingredientes selecionados, massa macia e recheios irresistíveis. Perfeitos para presentear ou compartilhar.", m:"Artesanal", img:"panetone.jpg", variants:[{n:"Chocotone",p:50},{n:"Frutas",p:45}]},
    {n:"Biscoitos no pote", d:"Biscoitos natalinos artesanais, com aquele sabor que traz aconchego.", m:"Pote", p:30, img:"biscoito-pote.jpg", f:["Cacau","Baunilha","Gingerbread"]},
    {n:"Biscoitos no saquinho", d:"Um mimo cheio de sabor, carinho e magia natalina.", m:"Saquinho", p:15, img:"biscoito-saquinho.jpg", f:["Cacau","Baunilha","Gingerbread"]},
    {n:"Pipoca presenteável", d:"Pipocas gourmet em caixinhas especiais de Natal.", m:"150 g", p:25, img:"pipoca.jpg", f:["Chocolate","Ninho"]}
  ]
};

/* ===== Helpers ===== */
const brl = v => v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const off = p => Math.round(p*(1-DISCOUNT)*100)/100;
const wa = msg => `https://wa.me/${WHATS}?text=${encodeURIComponent(msg)}`;
const icon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/></svg>`;
const orderBtn = (name,p,u="") => `<a class="order" target="_blank" rel="noopener" href="${wa(`Olá! Quero encomendar: ${name}, ${brl(off(p))}${u}${PROMO?" (com os 10% de desconto de hoje)":""}.`)}" aria-label="Encomendar ${esc(name)}">${icon}</a>`;
const esc = s => s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const priceHTML = (p,u="") => `<div class="price">${PROMO?`<span class="was">${brl(p)}${u}</span>`:""}<span class="now">${brl(off(p))}${u?`<small>${u}</small>`:""}</span>${PROMO?`<span class="off">-10%</span>`:""}</div>`;

function card(it){
  const inner = it.variants
    ? `<div class="split-prices">${it.variants.map(v=>`<div><span class="meta">${v.n}</span>${priceHTML(v.p)}</div>`).join("")}</div>${orderBtn(it.n+" ("+it.variants.map(v=>v.n).join(" / ")+")", it.variants[0].p)}`
    : `${priceHTML(it.p,it.u)}${orderBtn(it.n,it.p,it.u)}`;
  return `<article class="card reveal">
    <div class="card__img"><img src="img/${it.img}" alt="${esc(it.n)}" loading="lazy">${it.b?`<span class="card__badge">${it.b}</span>`:""}</div>
    <div class="card__body">
      <span class="meta">${it.m}${it.sv?` · ${it.sv}`:""}</span>
      <h3>${it.n}</h3>
      <p>${it.d}</p>
      ${it.f?`<div class="flavors">${it.f.map(x=>`<span>${x}</span>`).join("")}</div>`:""}
      <div class="card__foot">${inner}</div>
    </div>
  </article>`;
}
function row(it){
  const full = it.k ? `${it.k} ${it.n}` : it.n;
  return `<li><span class="name">${it.n}${it.s?`<small>${it.s}</small>`:""}</span>${priceHTML(it.p)}${orderBtn(full,it.p)}</li>`;
}

/* ===== Catálogo: lista única com categoria, busca e página do produto ===== */
const CATS = [
  {id:"tacas", nome:"Taças", t:"Taças", ti:"da felicidade", d:"Sobremesas em camadas, servidas na taça. Em média 1,200 kg, perfeitas para dividir na ceia."},
  {id:"colombas", nome:"Colombas", t:"Colombas", ti:"para a ceia toda", d:"A versão família das nossas sobremesas: travessa generosa de aproximadamente 1,700 kg."},
  {id:"sobremesas", nome:"Sobremesas", t:"Sobremesas", ti:"natalinas", d:"Clássicos que não podem faltar: cheesecake, pudins, tiramisù e banoffee."},
  {id:"rabanadas", nome:"Rabanadas", t:"Rabanadas", ti:"natalinas", d:"Douradinhas, tradicionais ou recheadas. Vendidas por quilo."},
  {id:"bolos", nome:"Bolos", t:"Bolos", ti:"natalinos", d:"Decorados para o Natal e vendidos por quilo. Escolha a massa e o recheio."},
  {id:"presentes", nome:"Presentes", t:"Para", ti:"presentear", d:"Panetones, biscoitos e pipocas em embalagens natalinas, prontos para presentear."}
];
const slug = s => s.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const descTaca = Object.fromEntries(MENU.tacas.map(t=>[t.n,t.d]));
const FOTO_TACA = {"Bombom de Uva":"taca-uva.jpg","Sagu ao vinho":"sagu-1.jpg"};
const P = [];
const add = (cat,o) => P.push({cat, id:slug(cat+"-"+o.nome), ...o});
MENU.tacas.forEach(t=>add("tacas",{nome:t.n, tipo:"Taça", d:t.d, m:t.m, sv:t.sv, p:t.p, img:t.img, b:t.b}));
MENU.tacas2.forEach(t=>add("tacas",{nome:t.n, tipo:"Taça", d:t.n==="Sagu ao vinho"?"Sagu banhado ao vinho, acompanhado do nosso suavíssimo creme belga.":CATS[0].d,
  m:"Em média 1,200 kg", sv:"cerca de 10 pessoas", p:t.p, img:FOTO_TACA[t.n], ilus:t.n==="Sagu ao vinho", b:t.n==="Sagu ao vinho"?"Novidade":""}));
MENU.colomba.forEach(c=>{
  const sagu = c.n==="Sagu ao vinho", base = descTaca[c.n]||descTaca[c.n.replace("Escondidinho de Brownie com maracujá","Brownie com Maracujá")];
  add("colombas",{nome:c.n, tipo:"Colomba", d:sagu?"Uma sobremesa tradicional de sagu banhado ao vinho, acompanhado do nosso suavíssimo creme belga.":(base?base+" Na colomba, travessa de aproximadamente 1,700 kg.":CATS[1].d),
    m:"Aprox. 1,700 kg", sv:"cerca de 14 pessoas", p:c.p, img:sagu?"sagu-2.jpg":(c.n==="Super Brownie"?"colomba.jpg":""), ilus:c.n==="Super Brownie", b:sagu?"Novidade":""});
});
["sobremesas","rabanadas","bolos","presentes"].forEach(k=>MENU[k].forEach(x=>add(k,{nome:x.n, d:x.d, m:x.m, sv:x.sv, p:x.p, u:x.u, img:x.img, b:x.b, f:x.f, v:x.variants})));
const nomeCompleto = x => x.tipo ? `${x.tipo} ${x.nome}` : x.nome;
const precoBase = x => x.v ? x.v[0].p : x.p;
const unid = x => x.u ? x.u.replace("/","") : "";
const fotoHTML = (x,alt=true) => x.img ? `<img src="${BASE}img/${x.img}" alt="${alt?esc(nomeCompleto(x)):""}" loading="lazy">` : `<span class="semfoto" aria-hidden="true">${esc(x.nome.split(" ").slice(0,2).join(" "))}</span>`;
const TOTAL = P.length;
document.querySelectorAll("[data-total]").forEach(el=>el.textContent=TOTAL);


document.querySelectorAll("[data-wa]").forEach(a=>{
  a.href = wa(a.dataset.wa); a.target="_blank"; a.rel="noopener";
});

/* scroll reveal */
const io = new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); }
}),{threshold:.12, rootMargin:"0px 0px -40px 0px"});
document.querySelectorAll(".reveal").forEach((el,i)=>{
  if(el.classList.contains("card")) el.style.transitionDelay = (i%3)*90+"ms";
  io.observe(el);
});
