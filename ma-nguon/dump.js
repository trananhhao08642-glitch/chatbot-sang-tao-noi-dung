const {N,O,pc}=require("./eval.js"),fs=require("fs"),J=f=>JSON.parse(fs.readFileSync(__dirname+"/"+f+".json"));
const f=JSON.parse(fs.readFileSync("/tmp/feats.json")),g={};f.forEach(x=>g[x[0]]=(g[x[0]]||0)+1);console.log(g);
const sets=[["Câu mới, bot chưa từng học",J("cham")],["Bộ dùng để chỉnh bot",J("holdout")]],rows=[];
for(const[n,s]of sets){const r=N.evalSet(s),o=N.evalSet(s,O.route2);r.forEach((x,i)=>rows.push([n,x.q,x.want,o[i].got,o[i].ok?"Đúng":"Sai",x.got,x.ok?"Đúng":"Sai",x.top3.join(", ")]));}
console.log("KB từ khóa",N.KB.reduce((a,d)=>a+d.k.split("|").length,0),"link",new Set(N.KB.flatMap(d=>d.s.map(s=>s[1]))).size,"chữ",N.KB.reduce((a,d)=>a+(d.a+" "+d.ex).split(/\s+/).length,0));
const src={C:"Claude soạn",D:"Claude soạn",V:"Claude soạn (bộ chấm vòng 1)",W:"Claude soạn",A:"Bản đầu",K:"Tên mục và từ khóa"};
fs.writeFileSync("/tmp/data.json",JSON.stringify({kb:N.KB.map(d=>[d.id,d.g,d.t,d.a,d.ex,"Có nguồn tham khảo",d.s.map(s=>s[1]).join("\n"),d.k.split("|").join(", ")]),ex:f.map(x=>[x[3],x[1],src[x[0]]]),syn:N.SYN,test:rows}));
