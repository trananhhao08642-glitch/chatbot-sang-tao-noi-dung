// Nhờ Gemini soạn câu hỏi, chỉ đưa tên mục, không đưa từ khóa hay câu trả lời
const fs=require("fs"),vm=require("vm"),{execFileSync}=require("child_process");
const c=vm.createContext({});vm.runInContext(fs.readFileSync(__dirname+"/kb.js","utf8"),c);
const key=process.env.GEMINI_API_KEY;
const topics=c.KB.map(d=>d.id+": "+d.t).join("\n"),seed=process.argv[2],n=process.argv[3];
const prompt=`Bạn đóng vai nhiều người Việt khác nhau (chủ shop nhỏ, sinh viên, nhân viên marketing mới) đang nhắn cho một chatbot về sáng tạo nội dung. Với MỖI mục dưới đây, viết ${n} câu hỏi tự nhiên mà người đó sẽ gõ, cách diễn đạt đời thường, đa dạng, không nhất thiết nhắc tên mục; khoảng 1/4 số câu gõ không dấu hoặc viết tắt nhẹ. Câu hỏi phải đủ rõ để người am hiểu biết nó thuộc đúng mục nào. Thêm 25 câu có nhãn "out" hoàn toàn không liên quan tới nội dung/marketing. Phong cách lần này: ${seed}.\n\nMỤC:\n${topics}\n\nTrả về JSON: mảng các mảng [câu hỏi, id].`;
const body=JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:1,responseMimeType:"application/json"}});
fs.writeFileSync("/tmp/b"+process.argv[4]+".json",body);fs.writeFileSync("/tmp/h_"+process.argv[4]+".txt","x-goog-api-key: "+key+"\nContent-Type: application/json\n",{mode:0o600});
for(const m of (process.argv[5]||"gemini-3-flash-preview,gemini-3.5-flash,gemini-flash-lite-latest").split(",")){
 const r=JSON.parse(execFileSync("curl",["-s","-m","100","-H","@/tmp/h_"+process.argv[4]+".txt","-d","@/tmp/b"+process.argv[4]+".json","https://generativelanguage.googleapis.com/v1beta/models/"+m+":generateContent"],{maxBuffer:1e8}).toString()||"{}");
 const t=r.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("");if(!t){console.log(m,r.error?.status||"trống");continue}
 const ids=new Set([...c.KB.map(d=>d.id),"out"]),a=JSON.parse(t).filter(x=>ids.has(x[1]));
 fs.writeFileSync(__dirname+"/"+process.argv[4]+".json",JSON.stringify(a,null,0).replace(/\],\[/g,"],\n["));console.log(process.argv[4],r.modelVersion,a.length);break}
