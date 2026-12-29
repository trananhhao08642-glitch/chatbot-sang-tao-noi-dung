/* ---- Bộ phân loại câu hỏi: hồi quy softmax học từ câu hỏi mẫu, chạy ngay trong trình duyệt ---- */
function cfeats(q){var s=syn(norm(q)),w=s.split(" ").filter(Boolean),o={},raw=q.toLowerCase().normalize("NFC").replace(/[^\p{L}\p{N}\s]/gu," ").split(/\s+/).filter(Boolean);
  w.forEach(function(x,i){o[x]=1;if(i)o[w[i-1]+"_"+x]=1;if(i>1)o[w[i-2]+"_"+w[i-1]+"_"+x]=1;if(i>1)o[w[i-2]+"*"+x]=1});
  if(/[^\x00-\x7f]/.test(q))raw.forEach(function(x,i){if(/[^\x00-\x7f]/.test(x))o["~"+x]=1;if(i)o["~"+raw[i-1]+"_"+x]=1});
  return Object.keys(o)}
var CLF=null;
function clfInit(){if(typeof MODEL==="undefined")return;var b=typeof atob==="function"?atob(MODEL.w):Buffer.from(MODEL.w,"base64").toString("latin1"),v={};MODEL.f.split(" ").forEach(function(x,i){v[x]=i});CLF={v:v,b:b,c:MODEL.c,k:MODEL.c.length}}
/* Trả về {mục: xác suất}; cover = phần đặc trưng của câu mà mô hình từng gặp */
function classify(q){var z=MODEL.b.slice(),n=0,hit=[],k=CLF.k,s=0,p={};cfeats(q).forEach(function(f){var i=CLF.v.hasOwnProperty(f)?CLF.v[f]:-1;if(i>=0){hit.push(i);n+=MODEL.i[i]*MODEL.i[i]}});n=Math.sqrt(n)||1;
  hit.forEach(function(i){var a=MODEL.i[i]/n*MODEL.s;for(var j=0;j<k;j++){var w=CLF.b.charCodeAt(i*k+j);z[j]+=(w>127?w-256:w)*a}});
  var m=Math.max.apply(null,z);z=z.map(function(x){return Math.exp(x-m)});z.forEach(function(x){s+=x});CLF.c.forEach(function(c,j){p[c]=z[j]/s});p.cover=hit.length;return p}
