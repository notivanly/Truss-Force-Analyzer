// AI-assisted educational benchmark draft. Run from repo root with Node.js.
const fs=require('node:fs'), path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
function slice(a,b){const i=html.indexOf(a),j=html.indexOf(b,i+1);if(i<0||j<0)throw Error('Source markers missing');return html.slice(i,j);}
function save(rows){fs.writeFileSync(path.join(__dirname,'results.csv'),rows.map(r=>r.join(',')).join('\n')+'\n');}
const solve=new Function(slice('function solveTruss(joints, members, EA)','/* ======================================================================\n     helpers:')+';return solveTruss')();
const rows=[['geometry','depth_m','load_kN','length_m','max_force_kN','max_displacement_m','reaction_residual_kN']];
function trial(type,H,P){const j=[],m=[];const add=(x,y,sup=null)=>{j.push({id:j.length,x,y,sup,load:0});return j.length-1};const bar=(a,b)=>m.push({id:m.length,a,b});const n=6,L=12;
for(let i=0;i<=n;i++)add(i*L/n,0,i===0?'pin':i===n?'roller':null);
for(let i=1;i<n;i++)j[i].load=P/(n-1);
for(let i=0;i<n;i++)bar(i,i+1);
if(type==='warren'){for(let i=0;i<n;i++)add((i+.5)*L/n,H);for(let i=0;i<n;i++){bar(i,n+1+i);bar(i+1,n+1+i);if(i<n-1)bar(n+1+i,n+2+i);}}
else {for(let i=1;i<n;i++)add(i*L/n,H);for(let i=1;i<n;i++){bar(i,n+i);if(i<n-1)bar(n+i,n+i+1);}bar(0,n+1);bar(n,2*n-1);for(let i=1;i<n/2;i++){if(type==='pratt')bar(n+i,i+1);else bar(i,n+i+1);}for(let i=n/2+1;i<n;i++){if(type==='pratt')bar(n+i,i-1);else bar(i,n+i-1);}}
const r=solve(j,m,100000);if(!r.ok)throw Error(type+': '+r.reason);if(Math.abs(r.react[0].ry-P/2)>1e-6||Math.abs(r.react[n].ry-P/2)>1e-6)throw Error('Reaction check failed');
return [type,H,P,r.len.reduce((a,b)=>a+b,0),r.maxAbs,r.maxU.v,Math.hypot(r.resX,r.resY)];}
for(const t of ['pratt','howe','warren'])for(const h of [1,2,3,4])for(const p of [10,20,40])rows.push(trial(t,h,p));save(rows);
