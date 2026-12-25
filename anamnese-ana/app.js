'use strict';
const VERSAO = '1.0.0';   // precisa casar com a VERSAO do sw.js
{
/* ---------- Roteiro: domínios baseados no DSM-5-TR (disfunções sexuais) e nas áreas
   avaliadas por instrumentos validados (FSFI, IIEF, ASEX). Perguntas escritas para este app;
   as escalas oficiais devem ser aplicadas à parte pela profissional. ---------- */
const DIF=["Nenhuma","Pouca","Moderada","Muita","Extrema"];
const SAT=["Nada","Pouco","Mais ou menos","Muito","Totalmente"];
const SEC=[
 {t:"Identificação",q:[
  {id:"nome",t:"Nome ou apelido",tipo:"texto"},
  {id:"nasc",t:"Data de nascimento",tipo:"data"},
  {id:"genero",t:"Como você descreve seu gênero?",tipo:"texto",ajuda:"Com suas palavras."},
  {id:"orient",t:"Como você descreve sua orientação sexual?",tipo:"texto",ajuda:"Com suas palavras. Pode deixar em branco."},
  {id:"relac",t:"Situação de relacionamento",tipo:"escolha",op:["Sem parceria","Namoro","Casado(a) ou união estável","Relação aberta ou não monogâmica","Outra"]}]},
 {t:"Motivo da consulta",q:[
  {id:"motivo",t:"O que trouxe você até aqui?",tipo:"longo"},
  {id:"inicio",t:"Há quanto tempo isso acontece?",tipo:"escolha",op:["Menos de 6 meses","6 meses ou mais","Desde sempre"]},
  {id:"situacao",t:"Acontece em todas as situações ou só em algumas?",tipo:"escolha",op:["Em todas","Só em algumas situações ou com algumas pessoas","Não sei"]},
  {id:"sofr",t:"Quanto isso incomoda ou faz sofrer?",tipo:"escala",op:DIF,dom:"Sofrimento"}]},
 {t:"Saúde",q:[
  {id:"doencas",t:"Tem alguma doença em tratamento?",tipo:"longo",ajuda:"Exemplos: diabetes, pressão alta, problemas hormonais, dor crônica."},
  {id:"remedios",t:"Usa algum remédio?",tipo:"longo",ajuda:"Antidepressivos, hormônios e remédios de pressão podem influenciar a sexualidade."},
  {id:"subst",t:"Usa álcool, cigarro ou outras substâncias?",tipo:"escolha",op:["Não","Às vezes","Com frequência","Prefiro não responder"]},
  {id:"humor",t:"Nas últimas semanas, quanto se sentiu ansioso(a) ou desanimado(a)?",tipo:"escala",op:DIF,dom:"Humor e ansiedade"}]},
 {t:"Resposta sexual",nota:"Pense nos últimos 6 meses.",q:[
  {id:"desejo",t:"Dificuldade com desejo ou interesse sexual",tipo:"escala",op:DIF,dom:"Desejo"},
  {id:"excit",t:"Dificuldade para se excitar (lubrificação, ereção ou sensação de excitação)",tipo:"escala",op:DIF,dom:"Excitação"},
  {id:"orgasmo",t:"Dificuldade para chegar ao orgasmo, ou orgasmo rápido demais",tipo:"escala",op:DIF,dom:"Orgasmo"},
  {id:"dor",t:"Dor ou desconforto na relação sexual",tipo:"escala",op:DIF,dom:"Dor"},
  {id:"freq",t:"A frequência sexual que você tem é…",tipo:"escolha",op:["Menor do que gostaria","Como gostaria","Maior do que gostaria"]}]},
 {t:"Satisfação e relação",q:[
  {id:"satsex",t:"Quanto você está satisfeito(a) com sua vida sexual?",tipo:"escala",op:SAT,dom:"Satisfação",inv:1},
  {id:"satrel",t:"Quanto está satisfeito(a) com a relação afetiva?",tipo:"escala",op:SAT,dom:"Relacionamento",inv:1},
  {id:"comunic",t:"Consegue conversar sobre sexo com a parceria?",tipo:"escolha",op:["Sim, com facilidade","Com alguma dificuldade","Não consigo","Não tenho parceria"]}]},
 {t:"Preferências",nota:"Responda só o que se sentir à vontade.",q:[
  {id:"gosta",t:"O que mais te dá prazer na vida sexual?",tipo:"longo"},
  {id:"incomoda",t:"O que não gosta ou não aceita?",tipo:"longo"},
  {id:"desejos",t:"Existe algo que deseja viver e ainda não viveu?",tipo:"longo"},
  {id:"autoerot",t:"Masturbação faz parte da sua vida?",tipo:"escolha",op:["Sim","Às vezes","Não","Prefiro não responder"]}]},
 {t:"História e crenças",q:[
  {id:"educ",t:"Como o sexo era tratado na sua família ou criação?",tipo:"escolha",op:["Com naturalidade","Pouco se falava","Como algo errado ou proibido","Prefiro não responder"]},
  {id:"religiao",t:"Crenças religiosas ou morais influenciam sua sexualidade?",tipo:"escolha",op:["Não","Um pouco","Muito","Prefiro não responder"]},
  {id:"dificeis",t:"Já viveu alguma experiência sexual difícil que queira contar à terapeuta?",tipo:"escolha",op:["Não","Sim, prefiro falar na sessão","Prefiro não responder"]},
  {id:"espera",t:"O que você espera da terapia?",tipo:"longo"}]}
];
const DOMS=["Desejo","Excitação","Orgasmo","Dor","Satisfação","Relacionamento","Sofrimento","Humor e ansiedade"];

/* ---------- guarda os dados só neste aparelho ---------- */
const CH="anamnese-ana-viana-v1";let mem={pac:[]};
const ler=()=>{try{const s=localStorage.getItem(CH);if(s)mem=JSON.parse(s)}catch(e){}};
const gravar=()=>{try{localStorage.setItem(CH,JSON.stringify(mem))}catch(e){}};
ler();
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById(id);
const aviso=t=>{const m=$("msg");m.textContent=t;m.style.display="block";clearTimeout(aviso.t);aviso.t=setTimeout(()=>m.style.display="none",2200)};
let atual=null,passo=0;
/* Paciente imaginária, só para demonstração */
const EXEMPLO={id:"exemplo",data:Date.UTC(2026,11,25,12),exemplo:1,consent:"2026-12-25",r:{
 nome:"Marina (exemplo fictício)",nasc:"1992-03-14",genero:"Mulher",orient:"Heterossexual",relac:"Casado(a) ou união estável",
 motivo:"Depois que minha filha nasceu, quase não sinto vontade de ter relações. Meu marido reclama e eu me sinto culpada.",
 inicio:"6 meses ou mais",situacao:"Em todas",sofr:3,
 doencas:"Hipotireoidismo, em tratamento.",remedios:"Levotiroxina e sertralina, há cerca de 8 meses.",subst:"Às vezes",humor:2,
 desejo:3,excit:2,orgasmo:2,dor:1,freq:"Menor do que gostaria",
 satsex:1,satrel:3,comunic:"Com alguma dificuldade",
 gosta:"Carinho, beijos longos, quando temos tempo sem pressa.",incomoda:"Quando parece obrigação.",desejos:"Uma viagem a dois, sem a rotina da casa.",autoerot:"Às vezes",
 educ:"Pouco se falava",religiao:"Um pouco",dificeis:"Não",espera:"Voltar a sentir vontade e parar de me sentir culpada."}};

function barra(bts){$("barra").innerHTML=bts.map((b,i)=>`<button class="btn ${b.sec?'sec':''}" data-i="${i}" ${b.off?'disabled':''}>${b.t}</button>`).join('');
 $("barra").querySelectorAll("button").forEach(x=>x.onclick=()=>bts[x.dataset.i].f());}

/* ---------- tela inicial ---------- */
function inicio(){
 atual=null;window.scrollTo(0,0);
 const l=mem.pac.slice().reverse();
 $("app").innerHTML=`<h1>Anamnese sexual</h1>
 <p class="mute">Um roteiro em ${SEC.length} partes para conhecer a história e a vida sexual de quem chega ao consultório.</p>
 <h2>Pacientes</h2>
 <div class="lista">${l.length?l.map(p=>`<button data-id="${esc(p.id)}"><span>${esc(p.r.nome||"Sem nome")}</span><span class="mute">${new Date(p.data).toLocaleDateString('pt-BR')}</span></button>`).join(''):'<p class="mute">Nenhuma anamnese ainda.</p>'}</div>
 <div class="aviso">As respostas ficam guardadas só neste aparelho. Nada é enviado pela internet.</div>`;
 $("app").querySelectorAll(".lista button").forEach(b=>b.onclick=()=>perfil(mem.pac.find(p=>p.id===b.dataset.id)));
 barra([{t:"Ver exemplo",sec:1,f:()=>perfil(EXEMPLO)},{t:"Nova anamnese",f:consent}]);
}

/* ---------- consentimento (LGPD: dado sensível) ---------- */
function consent(){
 window.scrollTo(0,0);
 $("app").innerHTML=`<h1>Antes de começar</h1>
 <div class="card"><p>Este questionário faz perguntas sobre sua saúde e sua vida sexual.</p>
 <p>As respostas são confidenciais e servem só para o atendimento com a terapeuta Ana Viana.</p>
 <p>Você pode pular qualquer pergunta e parar quando quiser.</p>
 <p class="mute">Estas informações são dados sensíveis pela LGPD. Elas ficam guardadas só neste aparelho.</p></div>
 <div class="ops"><button id="ok" aria-pressed="false">Li e concordo em responder</button></div>`;
 let ok=false;$("ok").onclick=e=>{ok=!ok;e.target.setAttribute("aria-pressed",ok);barra(bts())};
 const bts=()=>[{t:"Voltar",sec:1,f:inicio},{t:"Começar",off:!ok,f:()=>{atual={id:"p"+Date.now(),data:Date.now(),r:{},consent:new Date().toISOString()};passo=0;secao()}}];
 barra(bts());
}

/* ---------- uma seção por vez ---------- */
function campo(q){
 const v=atual.r[q.id]??"";const aj=q.ajuda?`<div class="ajuda">${esc(q.ajuda)}</div>`:"";
 if(q.tipo==="texto"||q.tipo==="data")return `<div class="q"><label for="${q.id}">${esc(q.t)}</label>${aj}<input type="${q.tipo==='data'?'date':'text'}" id="${q.id}" value="${esc(v)}"></div>`;
 if(q.tipo==="longo")return `<div class="q"><label for="${q.id}">${esc(q.t)}</label>${aj}<textarea id="${q.id}">${esc(v)}</textarea></div>`;
 const e=q.tipo==="escala";
 return `<div class="q"><div class="t">${esc(q.t)}</div>${aj}<div class="ops ${e?'esc':''}" data-q="${q.id}">${q.op.map((o,i)=>`<button type="button" data-v="${e?i:esc(o)}" aria-pressed="${String(v)===String(e?i:o)}">${e?`<b>${i}</b>`:''}${esc(o)}</button>`).join('')}</div></div>`;
}
function secao(){
 window.scrollTo(0,0);const s=SEC[passo];
 $("app").innerHTML=`<div class="prog">${SEC.map((_,i)=>`<i class="${i<=passo?'ok':''}"></i>`).join('')}</div>
 <p class="mute">Parte ${passo+1} de ${SEC.length}</p><h1>${esc(s.t)}</h1>${s.nota?`<p class="mute">${esc(s.nota)}</p>`:''}
 <div class="card">${s.q.map(campo).join('')}</div>`;
 $("app").querySelectorAll("input,textarea").forEach(el=>el.oninput=()=>{atual.r[el.id]=el.value});
 $("app").querySelectorAll(".ops").forEach(g=>g.querySelectorAll("button").forEach(b=>b.onclick=()=>{
  const q=SEC[passo].q.find(x=>x.id===g.dataset.q);const val=q.tipo==="escala"?Number(b.dataset.v):b.dataset.v;
  if(atual.r[q.id]===val){delete atual.r[q.id];b.setAttribute("aria-pressed","false");return}
  atual.r[q.id]=val;g.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b))}));
 barra([{t:passo?"Voltar":"Cancelar",sec:1,f:()=>{if(passo){passo--;secao()}else inicio()}},
  {t:passo<SEC.length-1?"Próxima":"Concluir",f:()=>{if(passo<SEC.length-1){passo++;secao()}else{mem.pac.push(atual);gravar();aviso("Anamnese salva");perfil(atual)}}}]);
}

/* ---------- perfil para a profissional ---------- */
function calc(p){
 const d={};SEC.forEach(s=>s.q.forEach(q=>{if(q.dom&&typeof p.r[q.id]==="number")d[q.dom]=q.inv?4-p.r[q.id]:p.r[q.id]}));return d;
}
function perfil(p){
 if(!p)return inicio();window.scrollTo(0,0);
 const d=calc(p),r=p.r,flags=[];
 const cron=r.inicio&&r.inicio!=="Menos de 6 meses",sofre=(r.sofr??0)>=2;
 ["Desejo","Excitação","Orgasmo","Dor"].forEach(k=>{if((d[k]??0)>=3)flags.push(`Dificuldade alta em <b>${k.toLowerCase()}</b>${cron&&sofre?", há 6 meses ou mais e com sofrimento. Vale investigar os critérios do DSM-5-TR.":"."}`)});
 if(r.remedios)flags.push("Usa remédios. Verificar se algum interfere na resposta sexual.");
 if((d["Humor e ansiedade"]??0)>=3)flags.push("Ansiedade ou desânimo alto nas últimas semanas.");
 if(r.dificeis==="Sim, prefiro falar na sessão")flags.push("Relatou experiência sexual difícil. Prefere falar na sessão.");
 if(r.freq&&r.freq!=="Como gostaria")flags.push(`Frequência sexual: ${esc(r.freq.toLowerCase())}.`);
 const todas=SEC.flatMap(s=>s.q.map(q=>({s:s.t,q,v:r[q.id]}))).filter(x=>x.v!==undefined&&x.v!=="");
 $("app").innerHTML=`${p.exemplo?'<div class="flag">Demonstração com uma paciente imaginária.</div>':''}<p class="mute">Perfil · ${new Date(p.data).toLocaleDateString('pt-BR')}</p><h1>${esc(r.nome||"Paciente")}</h1>
 <div class="card"><h2 style="margin-top:0">Áreas de dificuldade</h2><p class="mute">0 = nenhuma, 4 = extrema. Satisfação e relacionamento já invertidos: valor alto = menos satisfeito.</p>
 ${DOMS.map(k=>{const v=d[k];return `<div class="dom ${v>=3?'alto':''}"><div class="top">${k}<span>${v===undefined?'sem resposta':v+' de 4'}</span></div><div class="r"><i style="width:${(v??0)/4*100}%"></i></div></div>`}).join('')}</div>
 <div class="card"><h2 style="margin-top:0">Pontos para investigar</h2>${flags.length?flags.map(f=>`<div class="flag">${f}</div>`).join(''):'<p class="mute">Nenhum ponto de atenção pelas respostas.</p>'}</div>
 <div class="card"><h2 style="margin-top:0">Respostas</h2>${todas.map(x=>`<div class="resp"><b>${esc(x.q.t)}</b>${esc(x.q.tipo==="escala"?x.v+" · "+x.q.op[x.v]:x.v)}</div>`).join('')}</div>
 <div class="aviso">Este perfil organiza as respostas. Ele não é diagnóstico. A avaliação clínica é da profissional, que pode aplicar escalas validadas como FSFI, IIEF ou ASEX.</div>`;
 barra([{t:"Início",sec:1,f:inicio},{t:"Copiar perfil",f:()=>copiar(p,d,flags,todas)},...(p.exemplo?[]:[{t:"Apagar",sec:1,f:()=>apagar(p)}])]);
}
function copiar(p,d,flags,todas){
 const txt=["Anamnese sexual · "+(p.r.nome||"Paciente")+" · "+new Date(p.data).toLocaleDateString('pt-BR'),"",
  "ÁREAS (0 a 4)",...DOMS.map(k=>`${k}: ${d[k]??"-"}`),"","PONTOS PARA INVESTIGAR",...flags.map(f=>"- "+f.replace(/<[^>]+>/g,"")),"","RESPOSTAS",...todas.map(x=>`${x.q.t}: ${x.q.tipo==="escala"?x.v+" ("+x.q.op[x.v]+")":x.v}`)].join("\n");
 navigator.clipboard.writeText(txt).then(()=>aviso("Perfil copiado"),()=>aviso("Não consegui copiar"));
}
function apagar(p){
 $("app").insertAdjacentHTML("afterbegin",`<div class="card" id="conf"><p><b>Apagar a anamnese de ${esc(p.r.nome||"Paciente")}?</b></p><p class="mute">Não dá para desfazer.</p><div class="ops"><button id="sim">Sim, apagar</button><button id="nao">Não</button></div></div>`);
 window.scrollTo(0,0);$("nao").onclick=()=>$("conf").remove();
 $("sim").onclick=()=>{mem.pac=mem.pac.filter(x=>x.id!==p.id);gravar();aviso("Apagada");inicio()};
}
document.querySelectorAll('[data-versao]').forEach(e=>e.textContent='v'+VERSAO);
location.hash==="#exemplo"?perfil(EXEMPLO):inicio();
if('serviceWorker' in navigator){addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
}
