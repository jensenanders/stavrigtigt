const $ = id => document.getElementById(id);
let pool, current, score, streak, lives, locked;

function shuffle(a){return a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);}
function show(id){["start","game","end"].forEach(s=>$(s).classList.toggle("hidden",s!==id));}
function best(){return +localStorage.getItem("stavrigtigt-best")||0;}

function start(){
  pool = shuffle(QUESTIONS); score=0; streak=0; lives=3;
  show("game"); next();
}
function render(){
  $("score").textContent=score; $("streak").textContent=streak;
  $("lives").textContent="❤️".repeat(lives)+"🖤".repeat(3-lives);
}
function next(){
  if(lives<=0||!pool.length) return finish();
  current = pool.pop(); locked=false;
  $("sentence").innerHTML = current.s.includes("___")
    ? current.s.replace("___","<span class='blank'>&nbsp;</span>")
    : current.s;
  $("feedback").textContent=""; $("nextBtn").classList.add("hidden");
  $("options").innerHTML="";
  shuffle(current.o).forEach(o=>{
    const b=document.createElement("button"); b.textContent=o;
    b.onclick=()=>answer(b,o); $("options").appendChild(b);
  });
  render();
}
function answer(btn,o){
  if(locked) return; locked=true;
  const ok = o===current.a;
  [...$("options").children].forEach(b=>{ b.disabled=true; if(b.textContent===current.a) b.classList.add("right"); });
  if(ok){ streak++; score+=10+Math.min(streak-1,5)*2; $("feedback").textContent="Rigtigt! "+current.e; }
  else { btn.classList.add("wrong"); streak=0; lives--; $("feedback").textContent="Ikke helt. "+current.e; }
  const blank=document.querySelector(".blank"); if(blank) blank.textContent=current.a;
  render(); $("nextBtn").textContent = (lives<=0||!pool.length) ? "Se resultat" : "Næste";
  $("nextBtn").classList.remove("hidden");
}
function finish(){
  if(score>best()) localStorage.setItem("stavrigtigt-best",score);
  $("finalScore").textContent=score; $("best").textContent=best(); show("end");
}
$("startBtn").onclick=start; $("againBtn").onclick=start; $("nextBtn").onclick=next;
$("best").textContent=best();
