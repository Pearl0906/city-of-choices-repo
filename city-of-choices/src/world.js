const W = 960, H = 600;
const places = [
  { x: 60, y: 80, w: 180, h: 125, name: "NORTHSTAR STUDIO", fill: "#294653" },
  { x: 330, y: 48, w: 180, h: 120, name: "DATA LAB", fill: "#31534e" },
  { x: 570, y: 230, w: 180, h: 125, name: "PROJECT ROOM", fill: "#514653" },
  { x: 715, y: 60, w: 185, h: 120, name: "CLIENT HUB", fill: "#4c4a3c" },
  { x: 280, y: 390, w: 180, h: 125, name: "MANAGER'S OFFICE", fill: "#384e63" }
];
const missionSpots = [
  { id: "standup", x: 180, y: 245, npc: "M", color: "#f5a08b", name: "Maya" },
  { id: "incident", x: 450, y: 160, npc: "T", color: "#81d4ce", name: "Thabo" },
  { id: "handoff", x: 650, y: 320, npc: "L", color: "#f1cb76", name: "Lebo" },
  { id: "client", x: 760, y: 180, npc: "A", color: "#c1b0fa", name: "Amara" },
  { id: "feedback", x: 400, y: 420, npc: "M", color: "#f5a08b", name: "Maya" }
];
export function createWorld(canvas, callbacks) {
  const ctx = canvas.getContext("2d");
  const player = { x: 95, y: 270, r: 12, speed: 2.7, direction: 1, step: 0 };
  const keys = new Set();
  let raf = 0, lastTime = 0, completed = new Set(), nearby = null;
  let cameraPulse = 0;
  const missionMap = new Map();
  const trees = [];
  for (let i = 0; i < 34; i++) trees.push({ x: 25 + ((i * 173) % 910), y: 30 + ((i * 97) % 540), r: 8 + (i % 5) * 2 });
  function roundRect(x,y,w,h,r,fill,stroke) {
    ctx.beginPath(); ctx.roundRect(x,y,w,h,r); if (fill) { ctx.fillStyle=fill; ctx.fill(); } if (stroke) { ctx.strokeStyle=stroke; ctx.stroke(); }
  }
  function draw() {
    ctx.clearRect(0,0,W,H);
    const bg = ctx.createLinearGradient(0,0,W,H); bg.addColorStop(0,"#385c59"); bg.addColorStop(.5,"#274a4a"); bg.addColorStop(1,"#1c383d"); ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
    // Urban block grid and footpaths
    ctx.strokeStyle = "rgba(202,224,204,.07)"; ctx.lineWidth=1;
    for (let x=0;x<W;x+=32) { ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke(); }
    for (let y=0;y<H;y+=32) { ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke(); }
    ctx.fillStyle="#25363e"; ctx.beginPath();ctx.moveTo(0,285);ctx.lineTo(960,210);ctx.lineTo(960,275);ctx.lineTo(0,350);ctx.closePath();ctx.fill();
    ctx.strokeStyle="#8f9e8c";ctx.setLineDash([16,16]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,318);ctx.lineTo(960,242);ctx.stroke();ctx.setLineDash([]);
    ctx.strokeStyle="#c3d3b3";ctx.lineWidth=4;ctx.globalAlpha=.35;ctx.beginPath();ctx.moveTo(140,0);ctx.lineTo(190,600);ctx.moveTo(520,0);ctx.lineTo(560,600);ctx.moveTo(0,510);ctx.lineTo(960,460);ctx.stroke();ctx.globalAlpha=1;
    // Green islands
    trees.forEach((t,i)=>{ctx.fillStyle="rgba(9,28,30,.18)";ctx.beginPath();ctx.ellipse(t.x+3,t.y+5,t.r+2,t.r,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=i%2?"#42705d":"#4d7961";ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,Math.PI*2);ctx.fill();ctx.fillStyle="rgba(191,222,159,.25)";ctx.beginPath();ctx.arc(t.x-3,t.y-3,t.r*.45,0,Math.PI*2);ctx.fill();});
    // Buildings
    places.forEach((p,i)=>{
      roundRect(p.x+7,p.y+9,p.w,p.h,9,"rgba(7,18,24,.22)");
      roundRect(p.x,p.y,p.w,p.h,9,p.fill,"rgba(221,238,219,.22)");
      roundRect(p.x+9,p.y+9,p.w-18,22,4,"rgba(10,24,31,.28)");
      ctx.fillStyle="#d3e0d3";ctx.font="700 10px DM Sans, sans-serif";ctx.fillText(p.name,p.x+16,p.y+24);
      for(let wx=p.x+16;wx<p.x+p.w-16;wx+=28) for(let wy=p.y+43;wy<p.y+p.h-12;wy+=25){
        ctx.fillStyle=(Math.floor(wx+wy)%3===0)?"rgba(135,214,205,.45)":"rgba(224,219,170,.2)";
        roundRect(wx,wy,14,12,2,ctx.fillStyle);
      }
      ctx.fillStyle="rgba(255,255,255,.04)";ctx.fillRect(p.x+10,p.y+p.h-7,p.w-20,2);
    });
    // Crosswalk and street details
    for(let i=0;i<7;i++){ctx.fillStyle="rgba(231,233,204,.45)";ctx.save();ctx.translate(515+i*14,265-i*1.1);ctx.rotate(-.08);ctx.fillRect(0,0,6,30);ctx.restore();}
    // Decorative lamps
    [[65,320],[310,290],[530,380],[850,390],[220,490],[900,220]].forEach(([x,y])=>{
      ctx.strokeStyle="#a8b9a7";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-20);ctx.stroke();ctx.fillStyle="#f5ce83";ctx.beginPath();ctx.arc(x,y-22,4,0,Math.PI*2);ctx.fill();ctx.fillStyle="rgba(245,206,131,.12)";ctx.beginPath();ctx.arc(x,y-22,11,0,Math.PI*2);ctx.fill();
    });
    // NPC mission markers
    missionSpots.forEach((m,i)=>{
      if (completed.has(m.id)) {
        ctx.fillStyle="rgba(113,213,212,.8)";ctx.beginPath();ctx.arc(m.x,m.y,18,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="#17343a";ctx.font="bold 17px sans-serif";ctx.textAlign="center";ctx.fillText("✓",m.x,m.y+6);ctx.textAlign="left";
      } else {
        const pulse = 1 + Math.sin(performance.now()/300+i)*.09;
        ctx.fillStyle="rgba(255,118,95,.16)";ctx.beginPath();ctx.arc(m.x,m.y,25*pulse,0,Math.PI*2);ctx.fill();
        ctx.fillStyle=m.color;ctx.beginPath();ctx.arc(m.x,m.y,15,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle="#172b35";ctx.lineWidth=3;ctx.stroke();
        ctx.fillStyle="#14242c";ctx.font="bold 12px DM Sans";ctx.textAlign="center";ctx.fillText(m.npc,m.x,m.y+4);ctx.textAlign="left";
        ctx.fillStyle="#f7f3e8";ctx.font="bold 9px DM Sans";ctx.textAlign="center";ctx.fillText("!",m.x,m.y-26);ctx.textAlign="left";
      }
    });
    // Player shadow, body and face
    ctx.fillStyle="rgba(7,17,20,.35)";ctx.beginPath();ctx.ellipse(player.x+2,player.y+9,13,6,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#e87963";ctx.beginPath();ctx.roundRect(player.x-10,player.y-7,20,23,7);ctx.fill();
    ctx.fillStyle="#e7b28c";ctx.beginPath();ctx.arc(player.x,player.y-14,8,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#172b36";ctx.beginPath();ctx.arc(player.x,player.y-16,8,Math.PI,Math.PI*2);ctx.fill();
    ctx.fillStyle="#172b36";ctx.fillRect(player.x-8,player.y+13,6,10);ctx.fillRect(player.x+3,player.y+13,6,10);
    ctx.fillStyle="#f8e5c9";ctx.beginPath();ctx.arc(player.x+3,player.y-14,1.4,0,Math.PI*2);ctx.fill();
    // compass and subtle map marker
    ctx.fillStyle="rgba(13,28,33,.65)";roundRect(18,18,82,29,7);
    ctx.fillStyle="#90d4c8";ctx.font="700 9px DM Sans";ctx.fillText("NORTHSTAR CITY",29,36);
    ctx.strokeStyle="rgba(241,201,107,.7)";ctx.lineWidth=1;ctx.beginPath();ctx.arc(920,42,14,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(920,29);ctx.lineTo(924,42);ctx.lineTo(920,55);ctx.lineTo(916,42);ctx.closePath();ctx.fillStyle="#f1c96b";ctx.fill();
    ctx.textAlign="left";
  }
  function locate() {
    let closest = null, dist = 1e9;
    missionSpots.forEach((m) => {
      const d = Math.hypot(player.x-m.x, player.y-m.y);
      if (!completed.has(m.id) && d < dist) { dist=d; closest=m; }
    });
    const mission = closest && dist < 48 ? missionMap.get(closest.id) : null;
    if (mission !== nearby) { nearby=mission; callbacks.onNearby(mission); }
    const location = places.find((p)=>player.x>=p.x-30&&player.x<=p.x+p.w+30&&player.y>=p.y-25&&player.y<=p.y+p.h+25);
    callbacks.onLocation(location ? location.name : "Central District");
  }
  function tick(time) {
    const dt = Math.min(2.3,(time-lastTime)/16.67 || 1); lastTime=time;
    let dx=0,dy=0;
    if(keys.has("ArrowLeft")||keys.has("a"))dx--;if(keys.has("ArrowRight")||keys.has("d"))dx++;
    if(keys.has("ArrowUp")||keys.has("w"))dy--;if(keys.has("ArrowDown")||keys.has("s"))dy++;
    if(dx||dy){const len=Math.hypot(dx,dy);player.x+=dx/len*player.speed*dt;player.y+=dy/len*player.speed*dt;player.step+=.18*dt;}
    player.x=Math.max(22,Math.min(W-22,player.x));player.y=Math.max(45,Math.min(H-24,player.y));
    locate();draw();raf=requestAnimationFrame(tick);
  }
  function keydown(e) {
    const key=e.key.length===1?e.key.toLowerCase():e.key;
    if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();
    keys.add(key);
    if(key==="e" && nearby) callbacks.onInteract(nearby);
  }
  function keyup(e){const key=e.key.length===1?e.key.toLowerCase():e.key;keys.delete(key);}
  window.addEventListener("keydown",keydown);window.addEventListener("keyup",keyup);
  const api={
    start(){missionSpots.forEach((s)=>{const mission=window.__cityMissions?.find((m)=>m.id===s.id);if(mission)missionMap.set(s.id,mission);}); if(!missionMap.size){/* populated below through attach */} cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);},
    setCompleted(ids){completed=new Set(ids);locate();},
    setPlayerPosition(x,y){player.x=x;player.y=y;nearby=null;locate();},
    attachMissions(ms){ms.forEach((m)=>missionMap.set(m.id,m));},
    destroy(){cancelAnimationFrame(raf);window.removeEventListener("keydown",keydown);window.removeEventListener("keyup",keyup);}
  };
  return api;
}
