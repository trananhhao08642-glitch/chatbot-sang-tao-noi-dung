const fs=require("fs"),vm=require("vm"),R=f=>fs.readFileSync(f[0]==="/"?f:__dirname+"/"+f,"utf8");
function load(...f){const c=vm.createContext({console,atob});f.forEach(x=>vm.runInContext(R(x),c));vm.runInContext("build()",c);return c}
const N=load("kb.js","engine.js","clf.js",process.env.MODEL||"model.js"),O=load("old-engine.js"),T=vm.createContext({});vm.runInContext(R("tests-old.js"),T);
const dev=T.TESTS,hold=JSON.parse(R("holdout.json")),oldIds=new Set(O.KB.map(d=>d.id));
O.route2=(q,S)=>{const r=O.route(q,S);if(r.t==="web")r.t="out";return r};
const pc=r=>`${r.filter(x=>x.ok).length}/${r.length} (${(100*r.filter(x=>x.ok).length/r.length).toFixed(1)}%)`;
const out={};
for(const [n,s] of [["dev",dev],["holdout",hold]])for(const [m,rt] of [["cu",O.route2],["moi",N.route]])out[n+"-"+m]=N.evalSet(s,rt);
module.exports={out,N,O,oldIds,dev,hold,pc};
if(require.main===module){for(const k in out){const r=out[k];console.log(k,pc(r));
 if(k.startsWith("holdout")){const g=(f)=>pc(r.filter(f));const cov=x=>oldIds.has(x.want),acts=["gen","ideagen","handoff","greet","thanks","help"];
 console.log("  mục cũ",g(cov)," mục mới",g(x=>!cov(x)&&x.want!=="out"&&!acts.includes(x.want))," lệnh",g(x=>acts.includes(x.want))," ngoài phạm vi",g(x=>x.want==="out"));
 const kb=r.filter(x=>x.want!=="out"&&!acts.includes(x.want));console.log("  đúng mục trong top3",kb.filter(x=>x.top3.includes(x.want)).length+"/"+kb.length)}
 if(k.endsWith("moi")&&(k.startsWith("dev")||process.argv[2]))r.filter(x=>!x.ok).forEach(x=>console.log("  ✗",x.q,"→",x.got,"cần",x.want,x.top3.join(",")))}}
