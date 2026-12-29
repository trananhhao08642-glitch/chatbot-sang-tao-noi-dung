const {N,O,pc}=require("./eval.js"),fs=require("fs");
for(const f of process.argv[2].split(",")){const s=JSON.parse(fs.readFileSync((f[0]==="/"?f:__dirname+"/"+f+".json")));const r=N.evalSet(s),o=N.evalSet(s,O.route2);
const kb=r.filter(x=>x.want!=="out"),out=r.filter(x=>x.want==="out");
console.log(f,"cũ",pc(o),"| mới",pc(r),"| trong lĩnh vực",pc(kb),"| ngoài",pc(out),"| top3",kb.filter(x=>x.top3.includes(x.want)).length+"/"+kb.length,"| hỏi lại",kb.filter(x=>x.got==="suggest").length);
if(process.argv[3])r.filter(x=>!x.ok).forEach(x=>console.log(" ✗",x.q,"→",x.got,"cần",x.want,"|",x.top3.join(","),x.s&&x.s.toFixed(2)))}
