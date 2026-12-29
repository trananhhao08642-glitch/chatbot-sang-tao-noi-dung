/* ---- Bộ tìm kiếm và định tuyến. Không đụng tới giao diện nên chạy được cả trong Node để kiểm thử. ---- */
var OK=0.34,LOW=0.12,WP=0.7,WE=1.2; /* ngưỡng và trọng số, chọn bằng bộ kiểm định */
function norm(t){return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim()}
var SYN=[["status","caption"],["bai dang","caption"],["mo bai","hook"],["keu goi hanh dong","cta"],["call to action","cta"],["content calendar","lich noi dung"],["ke hoach noi dung","lich noi dung"],["tone of voice","tone"],["giong dieu","tone"],["khach hang muc tieu","persona"],["do hieu qua","kpi"],["reels","video ngan"],["shorts","video ngan"],["copyright","ban quyen"],["viral","xu huong"],["trend","xu huong"],["clip","video"],["xung em","xung ho"],["xung minh","xung ho"],["khach hang cua minh","persona"],["toi uu bai viet","seo"],["danh gia hieu qua","kpi"],["hieu qua chien dich","kpi"],["impression","kpi"],["luot hien thi","kpi"],["binh luan xau","binh luan tieu cuc"],["comment xau","binh luan tieu cuc"],["cau truc video","kich ban video"],["15 giay","video ngan"],["30 giay","video ngan"],["60 giay","video ngan"],["tiktok hay","chon kenh"],["facebook hay","chon kenh"],["instagram hay","chon kenh"],["youtube hay","chon kenh"],["fanpage hay","chon kenh"],["xem het","giu chan"],["thu hut khach","aida"],["agitate","pas"],["nut hanh dong","cta"],["keu goi dang ky","cta"],["loi dang bai","caption"],["tri tue nhan tao","ai"],["livestream","live"]];
var STOP="la va cua cho the nao gi co khong nhu de toi minh ban can muon hay nhung mot cac duoc thi o trong khi voi nay do ve ra sao lam nen thanh bao nhieu hien tai".split(" ");
/* Sửa lỗi gõ chỉ với các từ chuyên ngành dài, để không sửa nhầm từ tiếng Việt ngắn. */
var TERMS="hashtag caption content persona livestream thumbnail storytelling tiktok facebook instagram youtube prompt carousel infographic engagement influencer newsletter marketing funnel".split(" ");
function near(a,b){ /* khoảng cách sửa <= 1, tính cả đảo hai chữ kề nhau */
  if(a===b)return true;var la=a.length,lb=b.length;if(Math.abs(la-lb)>1)return false;
  var i=0;while(i<la&&i<lb&&a[i]===b[i])i++;
  if(la===lb)return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
  return la>lb?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)}
function fix(s){return s.split(" ").map(function(w){if(w.length<5||TERMS.indexOf(w)>=0)return w;for(var i=0;i<TERMS.length;i++)if(near(w,TERMS[i]))return TERMS[i];return w}).join(" ")}
function syn(s){s=" "+fix(s)+" ";SYN.forEach(function(p){s=s.split(" "+p[0]+" ").join(" "+p[1]+" ")});return s.trim()}
function feats(s){var w=s.split(" "),o=[];w.forEach(function(x,i){if(x&&STOP.indexOf(x)<0)o.push(x);if(i&&x&&w[i-1]&&STOP.indexOf(x)<0&&STOP.indexOf(w[i-1])<0)o.push(w[i-1]+"_"+x)});return o}
var IDX=null;
function build(){if(typeof clfInit==="function")clfInit();var N=KB.length,df={};
  IDX=KB.map(function(d){var tf={},ks=d.k.split("|").join(" ");feats(syn(norm(d.t+" "+ks+" "+ks+" "+d.a))).forEach(function(f){tf[f]=(tf[f]||0)+1});Object.keys(tf).forEach(function(f){df[f]=(df[f]||0)+1});return{d:d,tf:tf,ph:d.k.split("|").map(function(p){return syn(norm(p))}).filter(function(p,i,a){return p&&a.indexOf(p)===i})}});
  IDX.forEach(function(x){var n=0;x.w={};Object.keys(x.tf).forEach(function(f){var w=(1+Math.log(x.tf[f]))*Math.log(1+N/df[f]);x.w[f]=w;n+=w*w});x.n=Math.sqrt(n)});IDX.df=df;IDX.N=N;
  /* Câu hỏi mẫu (EXQ): so câu người dùng với từng câu mẫu, lấy câu gần nhất. */
  EXI=[];var ed={},E=typeof EXQ==="undefined"?[]:EXQ;E.forEach(function(e){var o={};feats(syn(norm(e[0]))).forEach(function(f){o[f]=1});Object.keys(o).forEach(function(f){ed[f]=(ed[f]||0)+1});EXI.push({id:e[1],f:o})});
  EXI.idf=function(f){return Math.log(1+E.length/(ed[f]||1))};EXI.forEach(function(e){var n=0;Object.keys(e.f).forEach(function(f){var i=EXI.idf(f);n+=i*i});e.n=Math.sqrt(n)})}
var EXI=[];
function nearEx(tf){var qn=0,ks=Object.keys(tf),by={};ks.forEach(function(f){var i=EXI.idf(f);qn+=i*i});qn=Math.sqrt(qn);
  EXI.forEach(function(e){var d=0;ks.forEach(function(f){if(e.f[f]){var i=EXI.idf(f);d+=i*i}});var c=qn&&e.n?d/(qn*e.n):0;(by[e.id]=by[e.id]||[]).push(c)});
  Object.keys(by).forEach(function(k){var a=by[k].sort(function(x,y){return y-x});by[k]=(a[0]||0)*0.7+(a[1]||0)*0.3});return by}
function rank(q){var s=syn(norm(q)),tf={};feats(s).forEach(function(x){tf[x]=1});var nx=EXI.length?nearEx(tf):{};
  return IDX.map(function(x){var dot=0,qn=0,hit=0,ph=0;Object.keys(tf).forEach(function(t){var i=Math.log(1+IDX.N/(IDX.df[t]||1));qn+=i*i;if(x.w[t])dot+=x.w[t]*i});
    x.ph.forEach(function(p){if((" "+s+" ").indexOf(" "+p+" ")>=0){ph++;hit+=0.24+0.06*Math.min(p.split(" ").length,4)}});
    return{d:x.d,ph:ph,s:(qn&&x.n?dot/(Math.sqrt(qn)*x.n):0)+Math.min(hit,0.7)*WP+(nx[x.d.id]||0)*WE,nx:nx.out||0}}).sort(function(a,b){return b.s-a.s})}
/* Từ báo hiệu câu hỏi thuộc lĩnh vực nội dung */
var DOM="noi dung|bai|video|clip|caption|hashtag|tag|facebook|tiktok|instagram|youtube|fanpage|khach|thuong hieu|quang cao|ban hang|dang|kenh|comment|binh luan|seo|blog|anh|nhac|banner|y tuong|viet|hook|cta|brief|kich ban|quay|tuong tac|marketing|truyen thong|content|post|status|reels|shop|email|live|ai|kol|koc|link".split("|");
function inDom(n){var a=" "+n+" ",b=" "+syn(n)+" ";return DOM.some(function(x){return a.indexOf(" "+x+" ")>=0||b.indexOf(" "+x+" ")>=0})||IDX.some(function(x){return x.ph.some(function(p){return b.indexOf(" "+p+" ")>=0})})}
function cleanTopic(t){var m=t.match(/.*\s(?:về|cho)\s+(.+)$/i);return(m?m[1]:t).replace(/[.?!]+$/,"").trim()}
var NOTTOPIC=/y tuong|^(hom nay|ngay mai|tuan nay|toi|minh|em|ban)( |$)/;
/* S: {topic,pend}. Trả về {t:loại,d:mục,s:điểm,all:xếp hạng,topic} */
function route(q,S){
  q=q.replace(/(^|\s)(ntn|nhu nao)(?=[\s?.!,]|$)/gi,"$1như thế nào");var n=norm(q),w=n.split(" ").length,p=" "+n+" ",all;
  if(/chuyen vien|(gap|noi chuyen|chat|nhan) (voi )?nguoi that|tu van vien|nhan vien ho tro|gap nguoi/.test(n))return{t:"handoff"};
  if(/^(xin chao|chao|hello|hi|alo|hey)\b/.test(n)&&w<=6&&!/chao hang/.test(n))return{t:"greet"};
  if(/^(cam on|thanks|thank you|tam biet|bye)\b/.test(n))return{t:"thanks"};
  if(/\b(ban|bot|may) (lam|giup) duoc (gi|nhung gi|viec gi)|^(giup|help|huong dan|menu)$|chuc nang (cua ban|cua bot|gi|nao)\b|ban la ai/.test(n))return{t:"help"};
  if(/(tron bo|chien dich|ca tuan|(7|bay) ngay|mot tuan)/.test(n)&&/^((toi|minh|em) )?((muon|can|hay|giup|nho) )*((giup|cho) (toi|minh|em) )?(lam|tao|soan|viet|len) /.test(n)&&/ cho /.test(p0(n))&&!/the nao|lam sao|ra sao|\bgi\b/.test(n)){var cm=q.match(/.*\scho\s+([^,.?!]+)$/i),ct=cm?cm[1].trim():"";return{t:"camp",topic:/^(toi|minh|em)$/.test(norm(ct))?"":ct}}
  if(S.pend==="idea"&&w<=8&&!/\bla gi\b|\bthe nao\b/.test(n)){if(rank(n)[0].s<0.45)return{t:"ideagen",topic:cleanTopic(q)}}
  if((/\b(cho|goi y|len|nghi|dua ra|tao|lam|muon|can)\b.*\by tuong\b/.test(n)&&!/\bo dau\b|\bthe nao\b|\bla gi\b|\blam gi\b|\bphai\b|\bbi (y|bi)|^(lam sao|cach|khi nao|tai sao) /.test(n))||/^((toi|minh|em) )?((muon|can|hay|giup|nghi) )*((giup|cho) (toi|minh|em) )?(sang tao |len |lam |nghi )?(noi dung|bai viet|content) (ve|cho) /.test(n)&&!/the nao|lam sao|ra sao|\bgi\b/.test(n)){
    var m=q.match(/.*(?:về|cho|ve)\s+([^,.?!]+)$/i),tp=m?m[1].trim():"";if(NOTTOPIC.test(norm(tp)))tp="";return{t:"ideagen",topic:tp}}
  var kind=!/chuan seo/.test(n)&&/caption|bai|kich ban|hook|cta|tieu de|noi dung|email|status/.test(n),tgt=/ (cho|ve) /.test(p),how=/vi du|la gi|the nao|gom |cau truc|lam sao|ra sao|\bsao\b|co can|co nen/.test(n);
  if(kind&&tgt&&!how&&/^(viet|soan|tao|cho minh|cho toi|(toi|minh|em) (can|muon)|giup)\b/.test(n)&&!/ cho (hay|tot|dep|nguoi|toi|minh|em|ban)$/.test(n))return{t:"gen"};
  if(tgt&&!how&&/^(kich ban|caption|hook|cta)\b.* ve /.test(n))return{t:"gen"};
  var ex=/\b(vi du|minh hoa)\b/.test(n);if(ex)n=n.replace(/\b(cho|vi du|minh hoa|them|mot)\b/g," ").replace(/\s+/g," ").trim();
  all=rankAll(ex?n:q);var dom=inDom(n),t0=all[0],po=all.po;
  var fu=S.topic&&w<=7&&/^(con|vay|the) /.test(n)&&rank(n)[0];if(fu&&fu.ph)return{t:'kb',d:fu.d,s:Math.max(fu.s,t0.s),all:all};
  if(S.topic&&((w<=7&&/^(con|vay|the|no|cai do|tiep|neu)\b/.test(n)&&t0.s<PH)||(ex&&n.split(" ").length<=2))){var td=KB.filter(function(k){return k.id===S.topic})[0];
    if(td){if(ex)return{t:"ex",d:td,s:1,all:[{d:td,s:1}]};
      var a2=rankAll(td.t+" "+q);if(a2[0].s>=PL)return{t:"kb",d:a2[0].d,s:a2[0].s,all:a2}}}
  if(po>=t0.s&&!(dom&&po<0.6&&t0.s>0.2)||(!all.cover&&!t0.ph))return{t:"out",s:po,all:all,dom:dom};
  if(t0.s>=PH||t0.s>=PL&&t0.s>1.8*all[1].s)return{t:ex?"ex":"kb",d:t0.d,s:t0.s,all:all};
  return{t:"suggest",all:all,s:t0.s}}
var PH=0.32,PL=0.15,WK=0.25;
/* Gộp xác suất của bộ phân loại với điểm từ khóa */
function rankAll(q){var p=classify(q),r=rank(norm(q)).map(function(x){return{d:x.d,ph:x.ph,s:(p[x.d.id]||0)*(1-WK)+Math.min(x.s,1)*WK}}).sort(function(a,b){return b.s-a.s});r.po=(p.out||0)*(1-WK);r.cover=p.cover;return r}
function p0(n){return" "+n+" "}
/* Nhãn để so với bộ kiểm thử */
function label(r){return r.t==="kb"?r.d.id:r.t==="ex"?r.d.id+"#ex":r.t}
function evalSet(set,rt){rt=rt||route;var rows=[],S;set.forEach(function(c){var seq=typeof c[0]==="string"?[c]:c;S={topic:null,pend:null};seq.forEach(function(p){var r=rt(p[0],S),g=label(r);if(r.d)S.topic=r.d.id;S.pend=r.t==="ideagen"&&!r.topic?"idea":null;
    rows.push({q:p[0],want:p[1],got:g,ok:g===p[1],top3:(r.all||[]).slice(0,3).map(function(x){return x.d.id}),s:r.s})})});return rows}
/* ---- Kiểm tra bài viết (quy tắc cố định, không cần mạng) ---- */
function checkPost(t){var o=[],tags=t.match(/#[\p{L}\p{N}_]+/gu)||[],lines=t.split("\n").filter(function(x){return x.trim()}),first=(lines[0]||"").trim(),words=(t.replace(/#[\p{L}\p{N}_]+/gu,"").match(/[\p{L}\p{N}]+/gu)||[]).length,n=" "+norm(t)+" ",low=t.toLowerCase();
  function add(ok,m){o.push({ok:ok,m:m})}
  add(first.length>0&&first.length<=125,"Dòng đầu dài "+first.length+" ký tự"+(first.length>125?", nên gọn lại để không bị cắt":""));
  add(tags.length<=5,"Có "+tags.length+" hashtag"+(tags.length>5?", Instagram chỉ cho tối đa 5":""));
  var cta=/ (nhan tin|inbox|dat hang|dat ngay|dat ban|dang ky|binh luan|comment|luu lai|luu bai|theo doi|chia se|ghe|goi|bam|mua ngay|xem them|nhan ngay) /.test(n);add(cta,cta?"Có lời kêu gọi hành động":"Chưa thấy lời kêu gọi hành động");
  var abs=(low.match(/(tốt nhất|rẻ nhất|đẹp nhất|ngon nhất|uy tín nhất|hàng đầu|duy nhất|số một|số 1|top 1|100%|cam kết khỏi|chữa khỏi|trị dứt điểm)/g)||[]).filter(function(x,i,a){return a.indexOf(x)===i});add(!abs.length,abs.length?"Từ dễ vi phạm nếu không có tài liệu chứng minh: "+abs.join(", "):"Không thấy từ tuyệt đối dễ vi phạm");
  var longs=t.split(/[.!?\n]+/).filter(function(x){return x.trim().split(/\s+/).length>30}).length;add(!longs,longs?longs+" câu dài hơn 30 chữ, nên tách ra":"Câu ngắn, dễ đọc");
  var caps=(t.match(/(?:^|\s)\p{Lu}{4,}(?=\s|[.,!?]|$)/gu)||[]).length;add(caps<=3,caps>3?"Viết hoa toàn bộ hơi nhiều ("+caps+" từ)":"Viết hoa vừa phải");
  var ph=t.match(/\[[^\]]+\]/g)||[];add(!ph.length,ph.length?"Còn chỗ chưa điền: "+ph.slice(0,4).join(" "):"Không còn chỗ trống chưa điền");
  return{words:words,items:o}}
