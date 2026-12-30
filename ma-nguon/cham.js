// Chấm một lần: bỏ câu gần trùng với mọi câu đã dùng (độ giống từ 0,6 trở lên), rồi so bản cũ và bản mới
const {N,O,pc,hold,dev}=require("./eval.js"),fs=require("fs"),T=JSON.parse(fs.readFileSync(__dirname+"/cham.json"));
const J=(a,b)=>{a=new Set(a.split(" "));b=new Set(b.split(" "));let i=0;a.forEach(x=>b.has(x)&&i++);return i/(a.size+b.size-i)};
const all=JSON.parse(fs.readFileSync("/tmp/feats.json")).map(x=>x[3]).concat(hold.concat(dev).filter(x=>typeof x[0]==="string").map(x=>x[0])).map(N.norm);
const K=T.filter(([q])=>{const n=N.norm(q);const s=all.some(t=>J(n,t)>=.6);if(s)console.log("bỏ",q);return!s});if(K.length<T.length)fs.writeFileSync(__dirname+"/cham.json",JSON.stringify(K).replace(/\],\[/g,"],\n["));
const r=N.evalSet(K),o=N.evalSet(K,O.route2),i=x=>x.want!=="out",x=x=>!i(x);
console.log("MỚI",pc(r),"CŨ",pc(o),"| trong lĩnh vực",pc(r.filter(i)),pc(o.filter(i)),"| ngoài",pc(r.filter(x)),pc(o.filter(x)),"| top3",r.filter(i).filter(x=>x.top3.includes(x.want)).length,"| hỏi lại",r.filter(x=>x.got==="suggest").length);
r.filter(x=>!x.ok).forEach(x=>console.log("✗",x.q,"→",x.got,"cần",x.want));
