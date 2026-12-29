/* THE LAST STATION — Chapter 3 visual pass.
 * Lightweight procedural stand-ins shaped from supplied GLB references.
 * No external renderer, network fetch, or heavy runtime dependency.
 */
(function (global) {
'use strict';
function part(engine,p,s,mat,r){return engine.addMesh(Object.assign({pos:p.slice(),scale:s.slice(),rot:(r||[0,0,0]).slice(),keepVisible:true},mat||{}));}
function human(engine,x,z,c,yaw){
 const ps=[],coat={tex:'woodCounter',color:c.coat||[.22,.29,.36],roughness:.82},pants={tex:'concrete',color:c.pants||[.12,.15,.19],roughness:.9},steel={tex:'trainSteel',color:[.18,.22,.28],metallic:.66,roughness:.42};
 const a=(p,s,m)=>ps.push({m:part(engine,[x+p[0],p[1],z+p[2]],s,m),p});
 a([0,.94,0],[.42,.62,.25],coat);a([0,1.28,.02],[.32,.16,.27],{tex:'trainSteel',color:c.vest||[.12,.20,.28]});
 a([-.11,.42,0],[.14,.78,.16],pants);a([.11,.42,0],[.14,.78,.16],pants);a([-.11,.06,.05],[.16,.11,.27],steel);a([.11,.06,.05],[.16,.11,.27],steel);
 a([-.27,.99,0],[.12,.52,.13],coat);a([.27,.99,0],[.12,.52,.13],coat);a([-.27,.70,.04],[.1,.12,.11],{geo:'sphere',tex:'white',color:[.56,.43,.34]});a([.27,.70,.04],[.1,.12,.11],{geo:'sphere',tex:'white',color:[.56,.43,.34]});
 a([0,1.38,0],[.12,.16,.12],{geo:'cyl',tex:'white',color:[.62,.48,.38]});a([0,1.59,.02],[.25,.29,.24],{geo:'sphere',tex:'white',color:c.skin||[.62,.48,.38]});a([0,1.72,-.015],[.26,.13,.25],{geo:'sphere',tex:'concrete',color:c.hair||[.1,.09,.08]});
 a([-.055,1.60,.13],[.027,.025,.018],{geo:'sphere',tex:'white',color:[.035,.03,.025],unlit:true});a([.055,1.60,.13],[.027,.025,.018],{geo:'sphere',tex:'white',color:[.035,.03,.025],unlit:true});
 if(c.guard){a([0,1.82,0],[.28,.08,.27],{geo:'sphere',tex:'trainSteel',color:[.08,.13,.2]});a([0,1.78,.12],[.30,.035,.16],steel);a([.11,1.15,.145],[.09,.13,.025],{tex:'brassKey',color:[.9,.68,.22],metallic:.8});}
 part(engine,[x,.018,z],[.9,.9,1],{geo:'plane',tex:'shadowBlob',rot:[-Math.PI/2,0,0],alpha:.7,unlit:true});
 ps[0].m.update=(_,t)=>{const bob=Math.sin(t*1.6+x)*.012,cy=Math.cos(yaw),sy=Math.sin(yaw);for(const q of ps){q.m.pos[0]=x+q.p[0]*cy+q.p[2]*sy;q.m.pos[1]=q.p[1]+(q.p[1]>.7?bob:0);q.m.pos[2]=z-q.p[0]*sy+q.p[2]*cy;q.m.rot[1]=yaw;}};
}
function car(engine,x,z,yaw,tint){
 const sy=Math.sin(yaw),cy=Math.cos(yaw),add=(lx,y,lz,s,m,rx)=>part(engine,[x+lx*cy+lz*sy,y,z-lx*sy+lz*cy],s,m,[rx||0,yaw,0]);
 const paint={tex:'carPaint',color:tint,metallic:.72,roughness:.32},glass={tex:'white',color:[.055,.095,.13],metallic:.58,roughness:.16},tire={geo:'cyl',tex:'asphalt',color:[.045,.05,.055],roughness:.96},rim={geo:'cyl',tex:'trainSteel',color:[.58,.63,.68],metallic:.92,roughness:.22};
 add(0,.56,0,[1.88,.52,3.72],paint);add(0,1,-.12,[1.48,.55,1.92],paint);add(0,1,.91,[1.4,.46,.07],glass,-.38);add(0,1,-1.12,[1.38,.43,.07],glass,.4);add(.75,1,-.12,[.05,.4,1.48],glass);add(-.75,1,-.12,[.05,.4,1.48],glass);
 for(const [wx,wz] of [[-.88,1.1],[.88,1.1],[-.88,-1.12],[.88,-1.12]]){add(wx,.34,wz,[.62,.23,.62],tire,Math.PI/2);add(wx+Math.sign(wx)*.13,.34,wz,[.34,.045,.34],rim,Math.PI/2);}
 add(0,.47,1.9,[.86,.18,.08],{tex:'trainSteel',color:[.12,.14,.17],metallic:.75});
 for(const wx of [-.62,.62]){add(wx,.63,1.89,[.30,.14,.05],{tex:'white',color:[.95,.82,.58],emissive:[.55,.38,.15],unlit:true});add(wx,.62,-1.88,[.28,.12,.05],{tex:'white',color:[.65,.08,.07],emissive:[.45,.03,.02],unlit:true});}
 part(engine,[x,.018,z],[2.8,4.5,1],{geo:'plane',tex:'shadowBlob',rot:[-Math.PI/2,0,0],alpha:.72,unlit:true});
}
function robert(engine,enemy){
 if(!enemy||!enemy.parts)return;
 Object.keys(enemy.parts).forEach(k=>{const v=enemy.parts[k];if(v&&typeof v==='object'&&'visible'in v)v.visible=false;});
 const x=enemy.pos.x,z=enemy.pos.z,all=[],steel={tex:'trainSteel',color:[.30,.36,.43],metallic:.88,roughness:.3,specPower:64,specStrength:.8},rust={tex:'rustPipe',color:[.48,.27,.19],metallic:.7,roughness:.62},glow={tex:'white',color:[1,.16,.07],emissive:[2.8,.18,.06],unlit:true};
 const a=(p,s,m,geo='box',r)=>{const q=part(engine,[x+p[0],p[1],z+p[2]],s,Object.assign({geo},m),r);all.push({m:q,p,r:r||[0,0,0]});};
 // Layered torso: ribbed chest, reinforced abdomen and warning plates.
 a([0,.92,0],[.54,.25,.42],steel,'cyl');a([0,1.42,0],[.68,.86,.48],steel);
 a([0,1.43,.255],[.48,.48,.07],rust);a([0,1.45,.30],[.20,.20,.055],glow,'sphere');
 a([0,1.62,.292],[.53,.12,.075],steel);a([0,1.25,.292],[.49,.10,.075],steel);
 a([-.22,1.43,.31],[.075,.32,.035],steel);a([.22,1.43,.31],[.075,.32,.035],steel);
 a([-.34,1.18,.29],[.16,.12,.055],rust);a([.34,1.18,.29],[.16,.12,.055],rust);
 a([0,1.08,.28],[.30,.12,.07],{tex:'white',color:[.78,.58,.16],emissive:[.12,.07,.01]});
 // Head, sensor eyes and antenna.
 a([0,1.94,0],[.40,.43,.38],steel,'sphere');a([0,1.82,.20],[.42,.10,.10],rust);
 a([-.12,1.98,.30],[.075,.06,.045],glow,'sphere');a([.12,1.98,.30],[.075,.06,.045],glow,'sphere');
 a([0,2.19,0],[.08,.22,.08],rust,'cyl');a([0,2.32,0],[.13,.045,.13],glow,'sphere');
 // Shoulder housings, pistons and oversized forearms.
 a([-.44,1.76,0],[.28,.32,.32],rust,'sphere');a([.44,1.76,0],[.28,.32,.32],steel,'sphere');
 a([-.44,1.76,.18],[.25,.12,.08],steel);a([.44,1.76,.18],[.25,.12,.08],rust);
 a([-.48,1.36,0],[.17,.62,.18],steel,'cyl');a([.48,1.36,0],[.19,.66,.19],rust,'cyl');
 a([-.49,1,.04],[.16,.38,.16],rust,'cyl');a([.49,.98,.04],[.18,.42,.18],steel,'cyl');
 a([-.49,.76,.12],[.24,.18,.24],steel);a([.49,.72,.14],[.27,.18,.27],rust);
 for(let i=0;i<3;i++){a([-.58+i*.09,.58,.23],[.045,.28,.045],steel,'cyl',[0,0,-.18]);a([.40+i*.09,.55,.28],[.05,.34,.05],rust,'cyl',[0,0,.20]);}
 // Back-mounted power canisters and exposed side conduits.
 a([-.28,1.48,-.29],[.16,.48,.18],rust,'cyl');a([.28,1.48,-.29],[.16,.48,.18],steel,'cyl');
 a([-.28,1.74,-.29],[.19,.08,.20],steel);a([.28,1.74,-.29],[.19,.08,.20],rust);
 a([-.37,1.30,-.20],[.055,.44,.055],rust,'cyl');a([.37,1.30,-.20],[.055,.44,.055],steel,'cyl');
 // Heavy legs, knee guards and broad magnetic boots.
 a([-.19,.50,0],[.19,.62,.20],rust,'cyl');a([.19,.50,0],[.19,.62,.20],rust,'cyl');
 a([-.19,.35,.17],[.24,.20,.08],steel);a([.19,.35,.17],[.24,.20,.08],steel);
 a([-.19,.14,.10],[.26,.14,.42],steel);a([.19,.14,.10],[.26,.14,.42],steel);
 const shadow=part(engine,[x,.02,z],[1.9,2,1],{geo:'plane',tex:'shadowBlob',rot:[-Math.PI/2,0,0],alpha:.86,unlit:true});
 all[1].m.update=(_,t)=>{const yaw=enemy.yaw||0,bob=Math.sin(t*5.2)*.035,cy=Math.cos(yaw),sy=Math.sin(yaw);for(const q of all){q.m.pos[0]=enemy.pos.x+q.p[0]*cy+q.p[2]*sy;q.m.pos[1]=q.p[1]+(q.p[1]>.8?bob:0);q.m.pos[2]=enemy.pos.z-q.p[0]*sy+q.p[2]*cy;q.m.rot[0]=q.r[0];q.m.rot[1]=yaw+q.r[1];q.m.rot[2]=q.r[2];}shadow.pos[0]=enemy.pos.x;shadow.pos[2]=enemy.pos.z;};
}
function speakRobert(text){if(!global.speechSynthesis||!global.SpeechSynthesisUtterance)return false;try{global.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='fa-IR';u.rate=.82;u.pitch=.52;u.volume=.88;const v=global.speechSynthesis.getVoices().find(q=>/^fa(-|_)/i.test(q.lang));if(v)u.voice=v;global.speechSynthesis.speak(u);return true;}catch(_){return false;}}
function spawn(engine,level,enemy,chapter){
 if(chapter===3){human(engine,-6.9,-7.2,{coat:[.20,.25,.31]},Math.PI/2);human(engine,6.2,-7.8,{coat:[.34,.25,.17]},-Math.PI/2);human(engine,-6.8,8.8,{coat:[.19,.30,.27],guard:true},Math.PI/2);if(enemy&&enemy.active)robert(engine,enemy);}
 else if(chapter===2){car(engine,-7,5,.02,[.22,.29,.36]);car(engine,7,-6.5,Math.PI,[.34,.25,.18]);}
}
global.Chapter3Visuals={spawn,speakRobert};
})(window);
