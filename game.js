const c=document.getElementById('game'),ctx=c.getContext('2d');
let W,H,scale,DPR;
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*DPR;c.height=H*DPR;c.style.width=W+'px';c.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0)}addEventListener('resize',resize);resize();
const names=['CHÁCARA','LAGO','CAMPO','SÓTÃO','BARCO','IGREJA','TELHADO'];
const colors=['#76bd57','#42a5bd','#62ad55','#755c49','#4d7394','#3d4160','#648fd1'];
let level=0,running=false,last=0,keys={},camera=0,shake=0,won=false;
const ground=()=>H-110;
let p={x:120,y:0,w:36,h:48,vx:0,vy:0,dir:1,health:3,inv:0,hatCooldown:0},boss=null,projectiles=[],particles=[],enemies=[],hat=null,spawnTimer=0,levelTime=0,webbed=0;
const levels=document.getElementById('levels');names.forEach((n,i)=>{let b=document.createElement('button');b.textContent=i+1;b.title=n;b.onclick=()=>start(i);levels.appendChild(b)});
function reset(){p={x:120,y:ground()-45,w:36,h:48,vx:0,vy:0,dir:1,health:3,inv:0,hatCooldown:0};boss=null;projectiles=[];particles=[];enemies=[];hat=null;camera=0;shake=0;won=false;spawnTimer=0;levelTime=0;webbed=0;
 if(level===0||level===6)b={x:W*.72,y:ground()-80,w:70,h:80,hp:3,max:3,type:level===6?'grandpa':'scarecrow',phase:0};
 if(level===1)b={x:W*.72,y:ground()-75,w:75,h:75,hp:3,max:3,type:'turtle'};
 if(level===2)b={x:W*.72,y:ground()-82,w:55,h:82,hp:3,max:3,type:'mig'};
 if(level===3)b={x:W*.72,y:ground()-70,w:60,h:70,hp:3,max:3,type:'skeleton'};
 if(level===4)b={x:W*.72,y:ground()-78,w:52,h:78,hp:3,max:3,type:'pirate'};
 if(level===5)b={x:W*.72,y:ground()-78,w:52,h:78,hp:3,max:3,type:'priest'};
 boss=b||null;
 if(level===0)enemies=[{x:430,y:ground()-38,w:38,h:38,type:'cow',alive:true},{x:720,y:ground()-38,w:38,h:38,type:'cow',alive:true}];
 if(level===1)enemies=[{x:380,y:ground()-25,w:34,h:25,type:'fish',alive:true},{x:650,y:ground()-25,w:34,h:25,type:'fish',alive:true}];
 if(level===2)enemies=[{x:500,y:ground()-70,w:30,h:70,type:'stick',alive:true},{x:780,y:ground()-70,w:30,h:70,type:'stick',alive:true}];
 if([3,4,5].includes(level))enemies=[{x:440,y:ground()-55,w:38,h:55,type:'ghost',alive:true,phase:0},{x:760,y:ground()-55,w:38,h:55,type:'ghost',alive:true,phase:0}];
 document.querySelectorAll('.levelselect button').forEach((b,i)=>b.classList.toggle('active',i===level));document.getElementById('stage').textContent=names[level];
}
function start(i=level){level=i;reset();running=true;won=false;document.getElementById('menu').classList.add('hidden')}
document.getElementById('play').onclick=()=>start(0);
addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowLeft','ArrowRight','ArrowUp','Space'].includes(e.code))e.preventEvent?.();if(e.code==='ArrowUp'||e.code==='KeyX'||e.code==='KeyZ')jump();if(e.code==='KeyC'||e.code==='KeyX')throwHat()});addEventListener('keyup',e=>keys[e.code]=false);
function bind(id,down,up){let el=document.getElementById(id);el.addEventListener(down==='jump'?'pointerdown':'pointerdown',()=>{if(down==='left')keys.ArrowLeft=true;if(down==='right')keys.ArrowRight=true;if(down==='jump')jump();if(down==='throw')throwHat()});el.addEventListener('pointerup',()=>{if(down==='left')keys.ArrowLeft=false;if(down==='right')keys.ArrowRight=false});el.addEventListener('pointercancel',()=>{})}bind('left','left');bind('right','right');bind('jump','jump');bind('throw','throw');
function jump(){if(running&&p.y>=ground()-p.h-2&&webbed<=0)p.vy=-11.5}
function throwHat(){if(!running||p.hatCooldown>0)return;p.hatCooldown=.45;hat={x:p.x+p.dir*20,y:p.y+18,vx:p.dir*11,w:22,h:10,life:1.5,back:false}}
function rect(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function hurt(dmg=1){if(p.inv>0)return;p.health-=dmg;p.inv=1.8;shake=12;if(p.health<=0){p.health=3;camera=0;p.x=120;p.y=ground()-p.h}}
function bossHit(){boss.hp--;shake=8;particlesBurst(boss.x+boss.w/2,boss.y+boss.h/2,'#ffe45e',18);if(boss.hp<=0){boss.dead=true;if(level===6){won=true;running=false;setTimeout(()=>showEnd(true),300)}else setTimeout(()=>start(level+1),900)}}
function particlesBurst(x,y,color,n){for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random-.5)*8,vy:(Math.random-.5)*8,life:1,color})}
function showEnd(win){document.querySelector('#menu .card').innerHTML='<h1>'+ (win?'VOCÊ ZEROU!':'FIM') +'</h1><p>Super Iniquiboy venceu a aventura!</p><button onclick="location.reload()">JOGAR NOVAMENTE</button>';document.getElementById('menu').classList.remove('hidden')}
function update(dt){if(!running)return;levelTime+=dt;if(p.inv>0)p.inv-=dt;if(p.hatCooldown>0)p.hatCooldown-=dt;if(webbed>0)webbed-=dt;if(shake>0)shake-=dt;
 let move=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(webbed<=0)p.vx+= (move*5-p.vx)*.18;p.dir=move||p.dir;p.vy+=.62;p.x+=p.vx;p.y+=p.vy;if(p.y+p.h>ground()){p.y=ground()-p.h;p.vy=0}p.x=Math.max(20,Math.min(W-60,p.x));
 if(hat){hat.x+=hat.vx;hat.life-=dt;if(hat.life<=0)hat=null;if(hat&&Math.abs(hat.x-p.x)>260)hat=null}
 enemies.forEach(e=>{if(!e.alive)return;if(e.type==='ghost'){e.phase=(levelTime*.8)%10;if(e.phase>7)e.visible=false;else e.visible=true}else e.visible=true;if(e.type==='fish'||e.type==='stick'||e.type==='cow'||e.type==='ghost'){let d=p.x-e.x;e.x+=Math.sign(d)*(.25+(level===2?0.35:0));if(rect(p,e)&&p.inv<=0){if(p.vy>1&&p.y+p.h-e.y<20&&p.y<e.y)p.vy=-9;else hurt()}}});
 projectiles.for(projectile=>{projectile.x+=projectile.vx;projectile.y+=projectile.vy||0;if(projectile.vy!==undefined)projectile.vy+=.04;});projectiles=projectiles.filter(q=>q.x>-80&&q.x<W+80&&q.y<H+80);
 if(boss&&!boss.dead){let phase=levelTime;boss.x+=Math.sin(phase*.7)*(.5+(level===6?.7:0));if(level===0&&phase%(3.4)<dt)projectiles.push({x:boss.x,y:boss.y+25,vx:-4,w:20,h:10,type:'hat'});if(level===1&&phase%(2.2)<dt)projectiles.push({x:boss.x,y:boss.y+20,vx:-5,w:22,h:22,type:'spike'});if(level===2&&phase%(1.7)<dt)projectiles.push({x:boss.x,y:boss.y+10,vx:-6,w:24,h:24,type:'ball'});if(level===3&&phase%(2.1)<dt){projectiles.push({x:boss.x,y:boss.y+10,vx:-5,w:18,h:18,type:'brick'});if(Math.floor(phase/2.1)%3===0&&phase%(2.1)<dt)projectiles.push({x:boss.x,y:boss.y+20,vx:-4,w:30,h:14,type:'web'})}if(level===4&&phase%(1.8)<dt)projectiles.push({x:boss.x,y:boss.y+25,vx:-7,w:26,h:8,type:'sword'});if(level===5&&phase%(1.8)<dt)projectiles.push({x:boss.x,y:boss.y+20,vx:-4,w:18,h:18,type:'bolt'});if(level===6){if(boss.phase===0&&phase%(3)<dt)projectiles.push({x:boss.x,y:boss.y+20,vx:-5,w:22,h:10,type:'hat'});if(boss.phase===1&&phase%(2.8)<dt)projectiles.push({x:boss.x,y:boss.y+25,vx:0,vy:-10,w:55,h:12,type:'line'});if(boss.phase===2&&phase%(1.5)<dt)projectiles.push({x:boss.x,y:boss.y+30,vx:-7,w:18,h:18,type:'water'})}}
 projectiles.forEach(q=>{if(rect(p,{x:q.x,y:q.y,w:q.w,h:q.w||q.h})&&p.inv<=0){if(q.type==='web')webbed=3;hurt();q.dead=true}});projectiles=projectiles.filter(q=>!q.dead);
 if(hat&&boss&&!boss.dead&&rect(hat,boss)&&(level===1||level===3||level===4||level===5||level===6)){bossHit();hat=null}
 if(rect(p,boss)&&boss&&!boss.dead){if(p.vy>0&&p.y+p.h-boss.y<24){p.vy=-10;bossHit()}else hurt()}
 particles.forEach(a=>{a.x+=a.vx;a.y+=a.vy;a.vy+=.25;a.life-=dt});particles=particles.filter(a=>a.life>0);
 document.getElementById('status').innerHTML='❤'.repeat(p.health)+'♡'.repeat(3-p.health)+' &nbsp; '+(boss?boss.hp+'/'+boss.max:'')+' HP';
}
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function draw(){ctx.save();if(shake>0)ctx.translate((Math.random-.5)*shake,(Math.random-.5)*shake);ctx.fillStyle=level===1?'#55bdd0':colors[level];ctx.fillRect(0,0,W,H);
 if(level===1){for(let i=0;i<35;i++){ctx.fillStyle='rgba(255,255,255,'+(.12+Math.random*.08)+')';ctx.fillRect((i*137-levelTime*18)%W,(i*89)%H,34,3)}ctx.fillStyle='#2d94a0';ctx.fillRect(0,ground(),W,H-ground())}
 if(level===2){ctx.fillStyle='#fff';ctx.strokeStyle='#fff';ctx.globalAlpha=.7;ctx.beginPath();ctx.arc(W*.75,H*.55,90,0,7);ctx.stroke();ctx.globalAlpha=1;ctx.fillStyle='#ece7dc';ctx.fillRect(0,ground(),W,H-ground())}
 if(level===0||level===6){ctx.fillStyle=level===6?'#4f78ad':'#3d8c3d';ctx.fillRect(0,ground(),W,H-ground());for(let i=0;i<14;i++){ctx.fillStyle='#6f3f24';ctx.fillRect(i*100-(levelTime*20)%100,ground()-145,25,145);ctx.fillStyle='#2e8b3c';ctx.beginPath();ctx.arc(i*100-(levelTime*20)%100+12,ground()-145,55,0,7);ctx.fill()} }
 if([3,4,5].includes(level)){ctx.fillStyle=level===3?'#5b4437':level===4?'#26384a':'#29283d';ctx.fillRect(0,ground(),W,H-ground());ctx.strokeStyle='#8e7d69';ctx.lineWidth=4;for(let y=ground()-220;y<ground();y+=55){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}for(let i=0;i<12;i++){ctx.fillStyle='#b9a58a';ctx.fillRect(i*110-(levelTime*8)%110,ground()-18,90,18)}}
 if(level===4){ctx.fillStyle='#8a5a32';ctx.fillRect(0,ground()-170,W,170);ctx.fillStyle='#1d2a38';ctx.fillRect(0,0,W,100)}
 if(level===5){ctx.fillStyle='#25233a';ctx.fillRect(0,0,W,ground());ctx.strokeStyle='#aaa493';ctx.lineWidth=14;ctx.beginPath();ctx.arc(W/2,ground()-150,170,Math.PI,0);ctx.stroke()}
 if(level===6){ctx.fillStyle='#a45738';ctx.fillRect(0,ground()-150,W,150);ctx.strokeStyle='#d69a64';ctx.lineWidth=8;for(let x=0;x<W;x+=90){ctx.beginPath();ctx.moveTo(x,ground()-150);ctx.lineTo(x,ground());ctx.stroke()}}
 // enemies
 enemies.forEach(e=>{if(!e.alive||e.visible===false)return;if(e.type==='cow')drawCow(e.x,e.y,e.w,e.h);else if(e.type==='fish')drawFish(e.x,e.y);else if(e.type==='stick')drawStick(e.x,e.y);else drawGhost(e.x,e.y)});
 // boss
 if(boss&&!boss.dead)drawBoss(boss);
 // player
 drawPlayer(p);
 if(hat){ctx.fillStyle='#d94f67';ctx.beginPath();ctx.ellipse(hat.x,hat.y,12,7,0,0,7);ctx.fill();ctx.fillStyle='#ffe9b0';ctx.fillRect(hat.x-7,hat.y-8,14,4)}
 projectiles.forEach(q=>{ctx.save();ctx.translate(q.x,q.y);if(q.type==='ball'){ctx.fillStyle='#eee';ctx.beginPath();ctx.arc(12,12,12,0,7);ctx.fill();ctx.fillStyle='#333';ctx.beginPath();ctx.arc(12,12,4,0,7);ctx.fill()}else if(q.type==='spike'||q.type==='sword'||q.type==='brick'||q.type==='bolt'||q.type==='water'||q.type==='hat'||q.type==='line'||q.type==='web'){ctx.fillStyle=q.type==='sword'?'#ddd':q.type==='brick'?'#b87555':q.type==='bolt'?'#b95cff':q.type==='water'?'#77e2ff':q.type==='hat'?'#efc44e':q.type==='web'?'#eee':'#f2b34e';roundRect(0,0,q.w,q.h,5)}ctx.restore()});
 particles.forEach(a=>{ctx.globalAlpha=a.life;ctx.fillStyle=a.color;ctx.fillRect(a.x,a.y,5,5)});ctx.globalAlpha=1;
 if(webbed>0){ctx.fillStyle='#f1f1d2cc';ctx.fillRect(p.x-12,p.y-8,p.w+24,p.h+16);ctx.fillStyle='#fff';ctx.font='bold 18px sans-serif';ctx.textAlign='center';ctx.fillText('PRESO '+webbed.toFixed(1)+'s',p.x+p.w/2,p.y-15)}
 ctx.restore();requestAnimationFrame(loop)}
function drawPlayer(q){ctx.save();ctx.translate(q.x,q.y);if(q.inv>0&&Math.floor(q.inv*10)%2)return;ctx.fillStyle='#254499';ctx.fillRect(7,28,22,20);ctx.fillStyle='#ffd19a';ctx.fillRect(8,7,20,21);ctx.fillStyle='#5b3024';ctx.fillRect(7,4,22,7);ctx.fillStyle='#d94f67';ctx.fillRect(3,0,30,7);ctx.fillStyle='#f5d24b';ctx.fillRect(14,15,4,4);ctx.fillRect(24,15,4,4);ctx.restore()}
function drawCow(x,y,w,h){ctx.fillStyle='#fff';ctx.fillRect(x,y,w,h);ctx.fillStyle='#4a3027';ctx.fillRect(x+5,y+5,12,12);ctx.fillRect(x+25,y+20,10,10);ctx.fillStyle='#2d241f';ctx.fillRect(x+6,y+h-8,8,8);ctx.fillRect(x+25,y+h-8,8,8)}
function drawFish(x,y){ctx.fillStyle='#ef9b55';ctx.beginPath();ctx.ellipse(x+17,y+12,17,12,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+25,y+9,3,0,7);ctx.fill();ctx.fillStyle='#e48a4a';ctx.beginPath();ctx.moveTo(x+1,y+12);ctx.lineTo(x-8,y+2);ctx.lineTo(x-7,y+20);ctx.fill()}
function drawStick(x,y){ctx.strokeStyle='#9a653e';ctx.lineWidth=7;ctx.beginPath();ctx.arc(x+15,y+12,10,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(x+15,y+22);ctx.lineTo(x+15,y+52);ctx.moveTo(x+15,y+32);ctx.lineTo(x,y+43);ctx.moveTo(x+15,y+32);ctx.lineTo(x+30,y+43);ctx.moveTo(x+15,y+52);ctx.lineTo(x+5,y+68);ctx.moveTo(x+15,y+52);ctx.lineTo(x+27,y+68);ctx.stroke()}
function drawGhost(x,y){ctx.fillStyle='rgba(230,230,255,.9)';ctx.beginPath();ctx.arc(x+19,y+18,19,Math.PI,0);ctx.lineTo(x+38,y+55);ctx.lineTo(x+28,y+45);ctx.lineTo(x+19,y+55);ctx.lineTo(x+10,y+45);ctx.lineTo(x,y+55);ctx.closePath();ctx.fill();ctx.fillStyle='#25294b';ctx.fillRect(x+10,y+16,5,9);ctx.fillRect(x+24,y+16,5,9)}
function drawBoss(b){ctx.save();ctx.translate(b.x,b.y);ctx.fillStyle=b.type==='cow'||b.type==='scarecrow'?'#8f623d':b.type==='mig'?'#f1a9a0':b.type==='turtle'?'#4caf68':b.type==='skeleton'?'#ddd8bd':b.type==='pirate'?'#3d332e':b.type==='priest'?'#24222f':'#6a4a34';if(b.type==='scarecrow'||b.type==='grandpa'){ctx.fillRect(18,24,34,56);ctx.fillStyle='#f0c29b';ctx.fillRect(18,5,34,24);ctx.fillStyle=b.type==='grandpa'?'#d9d9d9':'#8c2d22';ctx.fillRect(12,0,46,8)}else if(b.type==='turtle'){ctx.beginPath();ctx.ellipse(38,48,37,28,0,0,7);ctx.fill();ctx.fillStyle='#e9e3cb';ctx.beginPath();ctx.arc(38,18,24,0,7);ctx.fill()}else {ctx.fillRect(10,20,40,60);ctx.fillStyle='#efc39b';ctx.fillRect(13,2,34,24);if(b.type==='skeleton'||b.type==='priest')ctx.fillStyle='#d9dacd';ctx.fillRect(10,0,40,28)}ctx.restore();ctx.fillStyle='#fff';ctx.fillRect(b.x,b.y-20,b.w,7);ctx.fillStyle='#ef5b78';ctx.fillRect(b.x,b.y-20,b.w*(b.hp/b.max),7)}
function loop(t){let dt=Math.min(.033,(t-last)/1000||0);last=t;update(dt);draw();if(running){} }requestAnimationFrame(loop);
