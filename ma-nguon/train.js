// Xuất đặc trưng cho bộ phân loại. Đặc trưng: từ và cặp từ không dấu, từ có dấu (nếu câu có dấu)
const fs=require("fs"),vm=require("vm"),R=f=>fs.readFileSync(__dirname+"/"+f,"utf8"),J=f=>JSON.parse(R(f+".json"));
const c=vm.createContext({EXQ:[]});for(const f of["kb.js","engine.js","clf.js"])vm.runInContext(R(f),c);vm.runInContext("build()",c);
const acts=["gen","ideagen","handoff","greet","thanks","help"],T=vm.createContext({});vm.runInContext(R("tests-old.js"),T);
const flat=s=>s.flatMap(x=>typeof x[0]==="string"?[x]:[]).filter(x=>!acts.includes(x[1]));
const S={D:J("gemD"),E:J("gemE"),F:J("gemF")};for(let i=1;i<=6;i++)S["T"+i]=J("gemT"+i);
S.B=J("gemB");S.C=J("gemC");S.H=flat(J("holdout"));S.A=flat(T.TESTS);
S.K=c.KB.flatMap(d=>[[d.t,d.id],[d.t+" là gì",d.id],...d.k.split("|").filter(p=>p.includes(" ")).map(p=>[p,d.id])]);
S.O="kể chuyện cười|kể một câu chuyện ma|dịch câu này sang tiếng Anh|tính giúp 15% của 200|viết hàm javascript|sửa lỗi code java|lập trình web học gì|giải bài toán lớp 9|phương trình bậc nhất|đạo hàm của x bình phương|ai là tổng thống Mỹ|năm nay là năm con gì|tử vi hôm nay|bệnh sốt xuất huyết|đau bụng nên làm gì|tỷ giá đô la|giá xăng|giá bitcoin|cách nấu canh chua|kết quả bóng đá|lịch thi đấu ngoại hạng Anh|chỉ đường ra sân bay|vé máy bay đi Đà Nẵng|máy giặt không vắt|điện thoại bị đơ|bài hát này của ai|tên thủ đô của Nhật|cách trồng hoa hồng|chăm mèo con|lãi suất ngân hàng".split('|').map(x=>[x,'out']);
const o=[];for(const k in S)for(const[q,y]of S[k])o.push([k,y,c.cfeats(q),q]);
fs.writeFileSync("/tmp/feats.json",JSON.stringify(o));console.log(o.length);
