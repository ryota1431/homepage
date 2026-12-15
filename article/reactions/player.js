"use strict";

// Times are in seconds. The first view is a still. Press play to start at zero.
const entries = [
  {
    id: "thiolate", title: "チオラートの求核置換", category: "SN2", duration: 19, poster: 13.28,
    formula: "MeS⁻ ＋ ClCH₂CH₂OH → MeSCH₂CH₂OH ＋ Cl⁻",
    tags: "硫黄 メタンチオラート クロロエタノール 脱離基 求核剤 thiolate",
    hint: "Sの孤立電子対がC–Clの炭素を攻撃する。",
    points: [0, 1.7, 4.6, 7.1, 9.2, 10.94, 13.28, 15.04, 17.9]
  },
  {
    id: "sn2", title: "SN2反応", category: "求核置換", duration: 12, poster: 6.32,
    formula: "Nu⁻ ＋ CH₃CH₂Br → CH₃CH₂Nu ＋ Br⁻",
    tags: "二分子 背面攻撃 立体反転 ブロモエタン walden",
    hint: "Nu⁻がBrの反対側から近づき、C–Nu結合の形成とC–Br結合の切断が同時に進む。",
    points: [0, 2.38, 4.08, 6.32, 8.58, 11.12]
  },
  {
    id: "sn1", title: "SN1反応", category: "求核置換", duration: 14, poster: 10.24,
    formula: "(CH₃)₃CBr ＋ Nu⁻ → (CH₃)₃CNu ＋ Br⁻",
    tags: "一分子 脱離 カルボカチオン 中間体 平面 ブロモ tert ブチル",
    hint: "Br⁻が先に離れ、平面状のカルボカチオンができる。次にNu⁻が結合する。",
    points: [0, 1.07, 2.85, 4.48, 6.38, 8.60, 10.24, 13.56]
  },
  {
    id: "proton", title: "プロトン移動", category: "酸と塩基", duration: 16, poster: 10.28,
    formula: "NH₃ ＋ HCl → NH₄⁺ ＋ Cl⁻",
    tags: "プロトン化 アンモニア 塩化水素 アンモニウム 塩酸 酸塩基 proton",
    hint: "分子状のHClからNH₃がH⁺を受け取る。H–Cl結合の電子対はClに残る。",
    points: [0, 1.64, 3.60, 6.25, 7.92, 10.28, 12.04, 15.48]
  },
  {
    id: "amines", title: "アミンの塩基性", category: "共鳴", duration: 16, poster: 7.76,
    formula: "アニリンとベンジルアミン",
    tags: "アニリン ベンジルアミン 共役 孤立電子対 非局在化 PhNH2 PhCH2NH2 amine aniline",
    hint: "アニリンのNの孤立電子対は環に広がる。ベンジルアミンではCH₂が共役を切る。",
    points: [0, 3.17, 4.62, 6.56, 7.76, 9.96, 11.21, 14.05]
  },
  {
    id: "leaving", title: "脱離能の比較", category: "反応性", duration: 18, poster: 16.64,
    formula: "Cl⁻ と OH⁻ の脱離しやすさ",
    tags: "脱離基 塩基性 酸性 共役酸 共役塩基 塩化物イオン 水酸化物イオン leaving group",
    hint: "共役酸のHClは水より強い酸。Cl⁻はOH⁻より弱い塩基で、脱離しやすい。",
    points: [0, 2.95, 4.17, 6.93, 9.55, 12.79, 14.93, 16.64]
  }
];

const el = id => document.getElementById(id);
const video = el("video");
const slider = el("seek");
const player = el("player");
const pad = value => String(value).padStart(2, "0");
const stamp = t => pad(Math.floor(t / 60)) + ":" + pad(Math.floor(t % 60));
const normalize = q => q.normalize("NFKC").toLowerCase().replace(/[\s_⁻\-]/g, "");
let item, preview, requestId, noticeTimer;
function tell(message) {
  clearTimeout(noticeTimer);
  el("toast").textContent = message;
  el("toast").hidden = false;
  noticeTimer = setTimeout(() => el("toast").hidden = true, 2700);
}
function icon(id,symbol,label) {
  const button = el(id);
  button.querySelector("use").setAttribute("href","#"+symbol);
  button.setAttribute("aria-label",label);
  button.title=label;
}
function clock() {
  const t = preview ? item.poster : Math.min(video.currentTime,item.duration);
  slider.value = t;
  slider.style.setProperty("--played",(t/item.duration*100)+"%");
  slider.setAttribute("aria-valuetext",t.toFixed(1)+"秒 / "+item.duration+"秒");
  el("time").textContent = stamp(t)+"  /  "+stamp(item.duration);
}
function tick() {
  clock();
  if (!video.paused && !video.ended) requestId = requestAnimationFrame(tick);
}
function updatePlay() {
  cancelAnimationFrame(requestId);
  const paused=video.paused || video.ended;
  icon("play",paused?"play-icon":"pause-icon",paused ? (preview?"最初から再生":"再生"):"一時停止");
  tick();
}
function jump(t) {
  preview=false;
  video.currentTime=Math.min(item.duration,Math.max(0,t));
  updatePlay();
}
async function toggle() {
  if (!video.paused && !video.ended) return video.pause();
  if (preview || video.ended || video.currentTime >= item.duration-.01) jump(0);
  try { await video.play(); }
  catch(e) { if (e.name !== "AbortError") tell("再生できない場合はGIFを保存してご覧ください。"); }
}
function step(direction) {
  video.pause();
  const now = preview ? item.poster : video.currentTime;
  const next = direction>0 ? item.points.find(t=>t>now+.04) : [...item.points].reverse().find(t=>t<now-.04);
  jump(next ?? (direction>0 ? item.duration-.04 : 0));
}
function renderList() {
  const list=el("list"),query=normalize(el("query").value);
  list.replaceChildren();
  entries.forEach(entry => {
    if (!normalize([entry.title,entry.category,entry.tags,entry.formula].join(" ")).includes(query)) return;
    const row=document.createElement("a");
    row.className="entry";
    row.href="#"+entry.id;
    const active=item.id===entry.id;
    if(active) row.setAttribute("aria-current","true");
    for (const [key,text] of [["name",entry.title],["category",entry.category],["duration",stamp(entry.duration)]]) {
      const part = document.createElement("span");
      part.className = key;
      part.textContent = text;
      row.append(part);
    }
    row.addEventListener("click",e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      if(location.hash!=="#"+entry.id)history.pushState(null,"",row.hash);
      if(entry!==item) selectEntry(entry);
      el("query").blur();
      el("reader").scrollIntoView({block:"start"});
      el("play").focus({preventScroll:true});
    });
    list.append(row);
  });
  el("empty").hidden=!!list.childElementCount;
}
function selectEntry(entry) {
  video.pause();
  item=entry;preview=true;
  document.title=item.title+"｜有機反応機構集";
  el("title").textContent=item.title;
  el("equation").textContent=item.formula;
  el("hint").textContent=item.hint;
  el("save").href="reactions/media/"+item.id+".gif";
  el("save").download="reaction-"+item.id+".gif";
  el("controls").hidden=false;
  el("fallback").hidden=true;
  el("fallback").removeAttribute("src");
  video.hidden=false;
  video.poster="reactions/media/"+item.id+".png";
  video.setAttribute("aria-label",item.title);
  video.src="reactions/media/"+item.id+".mp4";
  video.defaultPlaybackRate=Number(el("speed").value);
  video.playbackRate=video.defaultPlaybackRate;
  video.load();
  slider.max=item.duration;
  updatePlay();renderList();
}
el("browse").addEventListener("click", e => {
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
  e.preventDefault();
  video.pause();
  el("reactions").scrollIntoView({block:"start"});
  el("query").focus({preventScroll:true});
});
function navigate(){
  if(location.hash==="#reactions" && item) return;
  const entry=entries.find(e=>e.id===location.hash.slice(1)) || entries[0];
  if(item!==entry)selectEntry(entry);
}
video.addEventListener("error",()=>{
  if(!video.error)return;
  video.hidden=true;
  el("controls").hidden=true;
  const img=el("fallback");
  img.alt=item.title;
  img.src=el("save").href;
  img.hidden=false;
  if(player.classList.contains("expanded")) expand(false);
});
["play","pause","ended"].forEach(event=>video.addEventListener(event,updatePlay));
video.addEventListener("timeupdate",clock);
el("film").onclick=()=>{ if(!video.hidden)toggle(); };
el("play").onclick=toggle;
el("next").onclick=()=>step(1);
el("prev").onclick=()=>step(-1);
el("loop").onclick=()=>{
  video.loop=!video.loop;
  el("loop").setAttribute("aria-pressed",String(video.loop));
  tell("リピート "+(video.loop?"オン":"オフ"));
};
el("speed").onchange=e=>{video.defaultPlaybackRate=video.playbackRate=Number(e.target.value)};
slider.oninput=()=>jump(Number(slider.value));
function expand(flag) {
  player.classList.toggle("expanded",flag);
  document.querySelectorAll("header,.navbar,#reactions,.heading,#equation,.tip,.tools,footer").forEach(node=>node.inert=flag);
  icon("full",flag?"shrink":"expand",flag?"全画面を終了":"全画面表示");
  el("full").focus({preventScroll:true});
}
el("full").onclick=()=>expand(!player.classList.contains("expanded"));
document.addEventListener("keydown",e=>{
  if(el("help").open || e.altKey || e.metaKey || e.ctrlKey)return;
  if(e.key==="Escape"&&player.classList.contains("expanded"))return expand(false);
  if(e.target.matches("input,select")||video.hidden)return;
  if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();step(e.key==="ArrowLeft"?-1:1)}
  if(e.code==="Space"&&!e.target.closest("button,a")){e.preventDefault();toggle()}
});
el("query").oninput=renderList;
el("clear").onclick=()=>{el("query").value="";renderList();el("query").focus()};
el("guide").onclick=()=>{video.pause();el("help").showModal()};
el("close").onclick=()=>el("help").close();
el("help").onclick=e=>{
  if(e.target!==el("help"))return;
  const b=e.target.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)el("help").close();
};
el("share").onclick=async()=>{
  const url=new URL(location.href);
  url.hash=item.id;
  if(url.protocol==="file:")return tell("端末内のプレビューです。公開後は反応ごとのリンクを共有できます。");
  try{
    if(navigator.share)await navigator.share({title:document.title,url:url.href});
    else {await navigator.clipboard.writeText(url.href);tell("リンクをコピーしました");}
  }catch(e){
    if(e.name!=="AbortError")window.prompt("この反応のリンクをコピー",url.href);
  }
};
window.addEventListener("hashchange",navigate);
window.addEventListener("popstate",navigate);
navigate();
