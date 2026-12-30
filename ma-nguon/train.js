// Xuất đặc trưng cho bộ phân loại. Đặc trưng: từ, cặp từ, bộ ba từ không dấu; thêm từ có dấu nếu câu có dấu
const fs=require("fs"),vm=require("vm"),R=f=>fs.readFileSync(__dirname+"/"+f,"utf8");
const c=vm.createContext({EXQ:[]});for(const f of["kb.js","engine.js","clf.js"])vm.runInContext(R(f),c);vm.runInContext("build()",c);
const acts=["gen","ideagen","handoff","greet","thanks","help"],T=vm.createContext({});vm.runInContext(R("tests-old.js"),T);
const S={};S.C=R("day.txt").trim().split("\n").flatMap(l=>{const i=l.indexOf(":");return l.slice(i+1).trim().split("|").map(q=>[q.trim(),l.slice(0,i)])});
const doc=f=>R(f).trim().split("\n").flatMap(l=>{const i=l.indexOf(":");return l.slice(i+1).trim().split("|").map(q=>[q.trim(),l.slice(0,i)])});
S.D=doc("day2.txt");S.V=JSON.parse(R("vong1.json"));/* bộ chấm vòng 1, đã xem nên chuyển thành câu dạy */
S.W=JSON.parse(R("bo2.json"));/* soạn cùng lúc với day2.txt, ý quá giống nhau nên không dùng để chấm */
S.A=T.TESTS.filter(x=>typeof x[0]==="string"&&!acts.includes(x[1]));
S.K=c.KB.flatMap(d=>[[d.t,d.id],[d.t+" là gì",d.id],...d.k.split("|").filter(p=>p.includes(" ")).map(p=>[p,d.id])]);
const o=[],bo=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D");
for(const k in S)for(const[q,y]of S[k])o.push([k,y,c.cfeats(q),q,c.cfeats(bo(q))]);
fs.writeFileSync("/tmp/feats.json",JSON.stringify(o));console.log(o.length,Object.keys(S).map(k=>k+S[k].length).join(" "));
