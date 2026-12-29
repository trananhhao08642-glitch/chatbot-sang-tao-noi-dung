/* ---- Trạng thái ---- */
var $=function(i){return document.getElementById(i)},log=$("log"),SK="sn-chat2",
  st={topic:null,pend:null,n:0,fb:[0,0]},H=[],TK=[],busy=null,noSearch=false,
  CFG={key:"",model:"gemini-3-flash-preview",search:true};
function store(k,v,s){try{(s||localStorage).setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function load(k,s){try{return JSON.parse((s||localStorage).getItem(k)||"null")}catch(e){return null}}
TK=load("sn-tk")||[];CFG=Object.assign(CFG,load("sn-cfg")||{});
var ss=load(SK,sessionStorage);if(ss&&ss.H){st=ss.st;H=ss.H}
function persist(){store(SK,{st:st,H:H},sessionStorage)}
function byId(id){return KB.filter(function(k){return k.id===id})[0]}
function esc(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function side(){var t=byId(st.topic);$("s-topic").textContent=t?t.t:"Chưa có";$("s-n").textContent=st.n;$("s-fb").textContent=st.fb[0]+"/"+st.fb[1];
  var on=!!CFG.key;$("aiNote").className=on?"on":"";$("aiNote").textContent=on?"Gemini đang bật":"Bật Gemini";
  $("tickets").textContent=TK.length?"":"Chưa có câu nào.";TK.forEach(function(k){var d=document.createElement("div");d.className="tk2";d.textContent="#"+k.id+" "+k.t+" · "+k.q;$("tickets").appendChild(d)})}
/* ---- Hiển thị tin nhắn: chỉ hỗ trợ tiêu đề, đậm, danh sách; mọi HTML đều bị khử ---- */
function md(t){var out="",list="",para=[];
  function inl(s){return esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,!?]|$)/g,"$1<i>$2</i>").replace(/`([^`]+)`/g,"$1")}
  function fp(){if(para.length){out+="<p>"+para.map(inl).join("<br>")+"</p>";para=[]}}
  function fl(){if(list){out+="</"+list+">";list=""}}
  t.split("\n").forEach(function(l){var m;
    if(m=l.match(/^\s*#{1,6}\s+(.+)/)){fp();fl();out+="<h4>"+inl(m[1])+"</h4>"}
    else if(m=l.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.+)/)){fp();var k=m[1]?"ol":"ul";if(list!==k){fl();out+=k==="ol"?'<ol start="'+(+m[1])+'">':"<ul>";list=k}out+="<li>"+inl(m[2])+"</li>"}
    else if(/^\s*(-{3,}|\*{3,})?\s*$/.test(l)){fp()}
    else{fl();para.push(l)}});
  fp();fl();return out}
function btn(x,l,f,c){var b=document.createElement("button");b.type="button";b.textContent=l;if(c)b.className=c;b.onclick=function(){f(b)};x.appendChild(b);return b}
function link(x,p,s){if(!/^https:\/\//.test(s[1]))return;var a=document.createElement("a");a.href=s[1];a.target="_blank";a.rel="noopener noreferrer";a.textContent=p+s[0];x.appendChild(a)}
function say(w,t,meta,old,temp){var d=document.createElement("div");d.className="m "+(w==="u"?"me":"bot");
  if(w==="u"){d.style.whiteSpace="pre-wrap";d.textContent=t}else d.innerHTML=md(t);
  meta=meta||{};var x=document.createElement("div");x.className="meta";
  if(meta.src){var sm=document.createElement("small");sm.textContent=meta.src;x.appendChild(sm)}
  (meta.links||[]).forEach(function(s){link(x,"Nguồn: ",s)});(meta.web||[]).slice(0,4).forEach(function(s){link(x,"Web: ",s)});
  if(meta.fb){if(!old)["Hữu ích","Chưa đúng"].forEach(function(l,i){btn(x,l,function(){st.fb[1]++;if(!i)st.fb[0]++;h.fb=i?"chưa đúng":"hữu ích";side();persist();x.querySelectorAll(".fb").forEach(function(y){y.disabled=true})},"fb")});btn(x,"Sao chép",function(b){copyText(t,b)})}
  if(meta.camp)btn(x,"Mở bộ 7 ngày",function(){campaign(meta.camp)},"star");
  if(meta.check)btn(x,"Kiểm tra bài này",function(){go("tools");$("p-check").scrollIntoView();$("ctext").value=t;runCheck()});
  (meta.opts||[]).forEach(function(id){var k=byId(id);if(k)btn(x,k.t,function(){if(!busy)showKB(k)})});
  if(meta.hand&&!old)btn(x,"Lưu câu này để hỏi người",function(b){b.disabled=true;ticket(meta.hand)});
  if(x.childNodes.length)d.appendChild(x);
  log.appendChild(d);log.scrollTop=log.scrollHeight;
  var h={w:w,t:t,meta:meta,at:new Date().toISOString()};if(!old&&!temp){H.push(h);persist()}return d}
function bot(t){return say("b",t)}
function copyText(t,b){function fb(){var ta=document.createElement("textarea");ta.value=t;ta.style.cssText="position:fixed;opacity:0";document.body.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand("copy")}catch(e){}ta.remove();done(ok)}
  function done(ok){if(!b)return;var o=b.dataset.o||b.textContent;b.dataset.o=o;b.textContent=ok?"Đã chép":"Không chép được";setTimeout(function(){b.textContent=o},1500)}
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(function(){done(true)},fb);else fb()}
function save(name,text,type){var a=document.createElement("a"),u=URL.createObjectURL(new Blob(["\ufeff"+text],{type:type}));a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},2000)}
function ticket(q){var d=new Date();TK.push({id:TK.length+1,q:q,t:("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)});store("sn-tk",TK);side();
  bot("Đã lưu câu #"+TK.length+": “"+q+"” vào danh sách cần hỏi người có chuyên môn. Danh sách chỉ nằm trên trình duyệt này, chưa gửi cho ai.")}
/* ---- Gemini ---- */
var ERR={key:"Khóa Gemini không đúng hoặc đã bị khóa.",quota:"Khóa Gemini đã hết lượt dùng.",time:"Gemini trả lời quá lâu.",net:"Không kết nối được Gemini.",empty:"Gemini không trả về nội dung.",stop:"Bạn đã dừng câu này."};
function fail(k){var e=new Error(k);e.k=k;return e}
function call(body,model,signal){
  return fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model)+":generateContent",{method:"POST",signal:signal,headers:{"Content-Type":"application/json","x-goog-api-key":CFG.key},body:JSON.stringify(body)})
  .then(function(r){if(r.ok)return r.json();throw fail(r.status===429?"quota":r.status===401||r.status===403||r.status===400?"key":"net")},function(e){throw e.name==="AbortError"?e:fail("net")})}
function llm(q,docs,task,ctl){
  var ctx=docs.map(function(d){return"- "+d.t+": "+d.a+" Ví dụ: "+d.ex}).join("\n"),turns=[];
  H.slice(0,-1).slice(-8).forEach(function(m){var r=m.w==="u"?"user":"model",l=turns[turns.length-1];if(l&&l.role===r)l.parts[0].text+="\n"+m.t;else if(l||r==="user")turns.push({role:r,parts:[{text:m.t.slice(0,1500)}]})});
  if(turns.length&&turns[turns.length-1].role==="user")turns.push({role:"model",parts:[{text:"…"}]});
  turns.push({role:"user",parts:[{text:q}]});
  var sys="Bạn là trợ lý sáng tạo nội dung truyền thông, trả lời bằng tiếng Việt, hôm nay là "+new Date().toLocaleDateString("vi-VN")+". "+task
    +"\nQuy tắc: Dựa trước hết vào KHO TRI THỨC; điều gì không có trong kho mà bạn không chắc thì nói rõ là chưa chắc. Không bịa số liệu, giá, đánh giá của khách hay đường link; chỗ thiếu dữ kiện thì để trong ngoặc vuông, ví dụ [giá]. Không dùng “nhất”, “số một”, “duy nhất” hay hứa chữa bệnh. Vào thẳng nội dung, không mở đầu xã giao. Không dùng bảng."
    +"\n\nKHO TRI THỨC\n"+(ctx||"(không có mục khớp)");
  function body(s){var b={systemInstruction:{parts:[{text:sys}]},contents:turns,generationConfig:{temperature:0.7}};if(s)b.tools=[{google_search:{}}];return b}
  var useS=CFG.search&&!noSearch,go=call(body(useS),CFG.model,ctl.signal);
  /* Khóa miễn phí có thể không kèm lượt tìm Google: thử lại không tìm kiếm rồi mới bỏ cuộc */
  if(useS)go=go.catch(function(e){if(e.k!=="quota")throw e;return call(body(false),CFG.model,ctl.signal).then(function(d){noSearch=true;return d})});
  go=go.catch(function(e){if(e.k!=="net"&&e.k!=="quota")throw e;if(CFG.model==="gemini-flash-lite-latest")throw e;return call(body(false),"gemini-flash-lite-latest",ctl.signal)});
  return go.then(function(d){var c=d&&d.candidates&&d.candidates[0],tx=((c&&c.content&&c.content.parts)||[]).filter(function(p){return!p.thought}).map(function(p){return p.text||""}).join("").trim();if(!tx)throw fail("empty");
    var g=(c.groundingMetadata&&c.groundingMetadata.groundingChunks)||[],seen={};
    return{t:tx,web:g.filter(function(x){return x.web&&x.web.uri&&!seen[x.web.uri]&&(seen[x.web.uri]=1)}).map(function(x){return[x.web.title||"trang web",x.web.uri]})}})}
/* Chạy AI; hỏng thì dùng câu trả lời có sẵn và nói rõ lý do */
function ask(q,docs,task,meta,fallback){
  if(!CFG.key)return fallback("");
  var ctl=new AbortController(),why="",w=say("b","Đang soạn câu trả lời…",null,false,true),tm=setTimeout(function(){why="time";ctl.abort()},60000);
  busy=function(){why="stop";ctl.abort()};$("send").textContent="Dừng";
  function end(){clearTimeout(tm);busy=null;$("send").textContent="Gửi";w.remove()}
  llm(q,docs,task,ctl).then(function(r){end();meta.src="Gemini"+(r.web.length?" + Google":"")+(docs.length?" + kho tri thức: "+docs.map(function(d){return d.t}).join(", "):" (không có trong kho tri thức, hãy kiểm tra lại)");meta.web=r.web;meta.fb=true;say("b",r.t,meta)},
    function(e){end();fallback(ERR[why||e.k]||ERR.net)})}
function withNote(note,src){return(note?note+" Đây là câu trả lời có sẵn. ":"")+src}
/* ---- Các kiểu trả lời ---- */
var HELP="Mình giúp được bốn việc:\n- **Giải đáp** "+KB.length+" chủ đề: công thức viết, kênh, kế hoạch, đo lường, luật quảng cáo, nhãn AI…\n- **Soạn bài**: gõ “viết caption cho quán trà sữa”, rồi thêm chi tiết của bạn\n- **Gợi ý ý tưởng**: gõ “cho ý tưởng về quán cà phê”\n- **Làm trọn bộ 7 ngày**: gõ “làm trọn bộ 7 ngày cho quán cà phê”, có cả ảnh và video";
function answerKB(d,ex){return ex?"**Ví dụ: "+d.t+"**\n"+d.ex:"**"+d.t+"**\n"+d.a+"\n\n**Ví dụ:** "+d.ex}
function related(all,d){return(all||[]).filter(function(x){return x.d!==d&&x.s>=LOW}).slice(0,2).map(function(x){return x.d.id})}
function showKB(d){say("u",d.t);st.topic=d.id;st.n++;side();say("b",answerKB(d),{src:d.s.length?"Kho tri thức, có nguồn tham khảo":"Kho tri thức",links:d.s,fb:true})}
function kindOf(n){return/kich ban|video|clip|reels|tiktok/.test(n)?"video":/\bhook\b|mo dau/.test(n)?"hook":/\bcta\b|keu goi/.test(n)?"cta":/\bpas\b/.test(n)?"pas":/email/.test(n)?"email":"aida"}
/* o: {f,p,aud,tone,pf,fact} */
function draft(f,o){var p=o.p,a=o.aud||"khách của mình",k=o.fact||"[điểm khác biệt có thật]",P=p.charAt(0).toUpperCase()+p.slice(1);return{
  aida:"**Caption AIDA cho "+p+"**\n"+P+" dành cho "+a+", bạn thử chưa?\n\n"+k+".\n\nHình dung [khoảnh khắc khách dùng "+p+" và thấy dễ chịu].\n\nNhắn tin cho mình để [đặt hàng hoặc hỏi giá].\n\n#[TenThuongHieu] #[ChuDe] #[Ngach]",
  pas:"**Caption PAS cho "+p+"**\n[Vấn đề "+a+" hay gặp]?\n\nĐể vậy thì [hậu quả thật, không phóng đại].\n\n"+P+": "+k+". Nhắn tin để mình tư vấn.",
  video:"**Kịch bản video 30 giây về "+p+"**\n1. 0–3 giây: cận cảnh "+p+". Lời: “"+a.charAt(0).toUpperCase()+a.slice(1)+" hay hỏi mình điều này…”\n2. 3–15 giây: làm thử, một ý duy nhất: "+k+"\n3. 15–25 giây: cho thấy kết quả thật, có phụ đề\n4. 25–30 giây: lời kêu gọi “Lưu lại để dùng khi cần”",
  hook:"**4 hook cho "+p+"**\n1. Câu hỏi: “Bạn chọn "+p+" dựa vào điều gì?”\n2. Con số: “3 điều nên biết trước khi chọn "+p+"”\n3. Vấn đề: “[Vấn đề thật khách hay gặp]? Xem hết video này.”\n4. Hậu trường: “Một ngày làm "+p+" bắt đầu lúc [giờ].”",
  cta:"**3 lời kêu gọi cho "+p+"**\n1. Nhắn tin: “Nhắn ‘GIÁ’ để nhận bảng giá "+p+".”\n2. Lưu bài: “Lưu lại để xem khi cần "+p+".”\n3. Bình luận: “Bạn muốn hỏi gì về "+p+"? Bình luận nhé.”",
  email:"**Email giới thiệu "+p+"**\nTiêu đề: [Lợi ích chính] từ "+p+"\n\nChào [tên khách],\n\n"+k+".\n\n[Một câu nói rõ ưu đãi và thời hạn thật.]\n\nNút: “Xem "+p+"”\n\nBạn không muốn nhận thư nữa? [Link từ chối nhận]"}[f]}
var FN={aida:"caption theo AIDA",pas:"caption theo PAS",video:"kịch bản video ngắn chia cảnh có thời lượng, hình, lời thoại",hook:"5 hook khác nhau",cta:"5 lời kêu gọi hành động",email:"email gồm 3 tiêu đề để chọn và thân thư"};
function make(q,f,o){var d=byId(f);st.topic=f;side();
  ask("Viết "+FN[f]+" cho: "+o.p+(o.aud?"\nKhách hàng: "+o.aud:"")+(o.tone?"\nGiọng điệu: "+o.tone:"")+(o.pf?"\nNền tảng: "+o.pf:"")+(o.fact?"\nDữ kiện thật: "+o.fact:"")+(q?"\nYêu cầu gốc: "+q:""),[d,byId("tone")],"Viết nội dung hoàn chỉnh bằng giọng của chính thương hiệu bán hàng. Không ghi nhãn từng bước như (Attention). Người dùng chưa cho biết tiện ích, nguyên liệu, giá, vị trí, ưu đãi hay trải nghiệm nào thì KHÔNG được tự nghĩ ra: để trong ngoặc vuông cho họ điền, tối đa 4 chỗ. Cuối bài liệt kê ngắn các thông tin cần điền.",{check:true,camp:o.p},
    function(note){say("b",draft(f,o),{src:withNote(note,"Khung có sẵn, thay chỗ trong ngoặc vuông bằng thông tin thật"),fb:true,check:true,camp:o.p})})}
function gen(q){var m=q.match(/.*?\s(?:cho|về|ve)\s+(?!mình\b|tôi\b|em\b|toi\b|minh\b)(.+)$/i),p=m?m[1].replace(/[.?!]+$/,"").trim():"";
  if(!p)return bot("Bạn muốn viết cho sản phẩm hoặc chủ đề nào? Ví dụ: “viết caption cho trà sữa matcha”.");make(q,kindOf(norm(q)),{p:p})}
function ideas(tp){if(!tp){st.pend="idea";persist();return bot("Bạn muốn ý tưởng cho chủ đề hoặc sản phẩm nào? Ví dụ: quán cà phê, khóa học tiếng Anh.")}
  st.topic="idea";side();
  var L=[["Giáo dục","3 lỗi hay gặp với "+tp],["Hướng dẫn",tp+" cho người mới: bắt đầu từ đâu"],["Giải trí","Thử thách 24 giờ cùng "+tp],["Khách hàng","Một khách kể lại trải nghiệm thật với "+tp],["Hậu trường","Một ngày làm việc phía sau "+tp],["Hỏi đáp","Trả lời 5 câu hay được hỏi về "+tp]];
  ask("Cho 6 ý tưởng nội dung về: "+tp,[byId("pillars"),byId("idea")],"Mỗi ý tưởng gồm góc nhìn, định dạng và một câu hook. Đánh số.",{},function(note){say("b","**6 ý tưởng về "+tp+"**\n"+L.map(function(x,i){return(i+1)+". "+x[0]+": “"+x[1]+"”"}).join("\n")+"\n\nChọn một ý rồi gõ “viết caption cho "+tp+"”.",{src:withNote(note,"Khung ý tưởng có sẵn"),fb:true})})}
function handle(q){st.n++;var r=route(q,st);H[H.length-1].route=label(r);H[H.length-1].score=r.s?+r.s.toFixed(3):null;if(r.t!=="ideagen")st.pend=null;side();persist();
  if(r.t==="handoff"){var pv=H.slice(0,-1).filter(function(m){return m.w==="u"&&m.route!=="handoff"}).pop();return pv?ticket(pv.t):bot("Bạn gõ câu cần hỏi trước, rồi mình lưu vào danh sách cần hỏi người có chuyên môn.")}
  if(r.t==="greet")return bot("Chào bạn! "+HELP);if(r.t==="help")return bot(HELP);
  if(r.t==="thanks")return bot("Không có gì! Cần gì thêm cứ nhắn mình nhé.");
  if(r.t==="camp"){var cp=r.topic;return cp?say("b","Mình làm được trọn bộ 7 bài, 7 ảnh và 1 video cho **"+cp+"**. Bấm nút dưới để mở.",{camp:cp}):bot("Bạn muốn làm trọn bộ cho sản phẩm nào? Ví dụ: “làm trọn bộ 7 ngày cho quán phở”.")}
  if(r.t==="gen")return gen(q);
  if(r.t==="ideagen"){if(r.topic)st.pend=null;return ideas(r.topic)}
  if(r.t==="kb"||r.t==="ex"){st.topic=r.d.id;side();var rel=related(r.all,r.d);
    return ask(q,r.all.slice(0,3).filter(function(x){return x.s>LOW}).map(function(x){return x.d}),"Trả lời câu hỏi ngắn gọn, thực tế, kèm một ví dụ.",{links:r.d.s,opts:rel},
      function(note){say("b",answerKB(r.d,r.t==="ex"),{src:withNote(note,r.d.s.length?"Kho tri thức, có nguồn tham khảo":"Kho tri thức"),links:r.d.s,opts:rel,fb:true})})}
  var top=r.all.slice(0,3).map(function(x){return x.d});
  if(r.t==="suggest")return ask(q,top,"Trả lời câu hỏi ngắn gọn, thực tế.",{opts:top.map(function(d){return d.id})},function(note){say("b","Mình chưa chắc ý bạn. Bạn muốn hỏi mục nào?",{src:note,opts:top.map(function(d){return d.id}),hand:q})});
  ask(q,[],"Câu này có thể nằm ngoài sáng tạo nội dung. Trả lời thật ngắn nếu bạn chắc chắn, rồi nhắc bạn chuyên về sáng tạo nội dung. Câu hỏi về sức khỏe, pháp lý hay tiền bạc thì khuyên hỏi người có chuyên môn.",{hand:q},
    function(note){say("b","Câu này nằm ngoài những gì mình có dữ liệu, nên mình không trả lời bừa. Mình chuyên về sáng tạo nội dung: caption, video, hashtag, kế hoạch đăng, đo hiệu quả.",{src:note,hand:q})})}
function sendMsg(){if(busy)return busy();var v=$("in").value.trim();if(!v)return;$("in").value="";grow();submit(v)}
function submit(v){if(busy)return;go("chat");say("u",v);handle(v)}
/* ---- Chuyển trang ---- */
function go(v){["studio","chat","kb","tools"].forEach(function(k){$("v-"+k).classList.toggle("on",k===v)});[].forEach.call($("nav").children,function(b){if(b.dataset.v===v)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});if(v==="chat"){log.scrollTop=log.scrollHeight;if(innerWidth>760)$("in").focus()}store("sn-view",v,sessionStorage)}
[].forEach.call($("nav").children,function(b){b.onclick=function(){go(b.dataset.v)}});$("home").onclick=function(e){e.preventDefault();go("studio")};$("aiNote").onclick=function(){go("tools");$("p-ai").scrollIntoView();$("k-key").focus()};
/* ---- Công cụ ---- */
function runCheck(){var t=$("ctext").value.trim(),o=$("cout");o.textContent="";if(!t){o.textContent="Dán bài viết vào ô trên trước nhé.";return}
  var r=checkPost(t),s=document.createElement("p");s.className="hint";s.textContent=r.words+" chữ · "+r.items.filter(function(x){return x.ok}).length+"/"+r.items.length+" mục đạt";o.appendChild(s);
  r.items.forEach(function(x){var d=document.createElement("div");d.className="ck1 "+(x.ok?"yes":"no");var b=document.createElement("b");b.textContent=x.ok?"Đạt":"Xem lại";var sp=document.createElement("span");sp.textContent=x.m;d.appendChild(b);d.appendChild(sp);o.appendChild(d)})}
$("cbtn").onclick=runCheck;
function kbList(){var q=$("kq").value.trim(),o=$("kblist"),G={},hit=q?rankAll(q).filter(function(x,i){return x.ph||x.s>.12&&i<6||norm(x.d.t).indexOf(norm(q))>=0}).map(function(x){return x.d}):KB;o.textContent="";
  hit.forEach(function(d){var g=q?"Kết quả":d.g;(G[g]=G[g]||[]).push(d)});if(!hit.length)o.textContent="Không có mục nào khớp. Thử từ khác nhé.";
  Object.keys(G).forEach(function(g){var h=document.createElement("h2");h.textContent=g;var l=document.createElement("div");l.className="kbg";G[g].forEach(function(d){var e=document.createElement("details"),s=document.createElement("summary"),p=document.createElement("p"),x=document.createElement("p");s.textContent=d.t;p.textContent=d.a;x.textContent="Ví dụ: "+d.ex;e.appendChild(s);e.appendChild(p);e.appendChild(x);d.s.forEach(function(k){link(e,"",k)});btn(e,"Hỏi tiếp về mục này",function(){if(!busy){go("chat");showKB(d)}},"ghost");l.appendChild(e)});o.appendChild(h);o.appendChild(l)})}
$("kq").oninput=kbList;$("kbn").textContent=KB.length+" chủ đề, mục nào cũng ghi nguồn tham khảo để bạn mở ra đối chiếu.";
$("k-key").value=CFG.key;$("k-model").value=CFG.model;$("k-search").checked=CFG.search;
function saveCfg(){CFG={key:$("k-key").value.trim(),model:$("k-model").value,search:$("k-search").checked};noSearch=false;var ok=store("sn-cfg",CFG);side();return ok}
$("k-save").onclick=function(){saveCfg();var m=$("k-msg");if(!CFG.key){m.textContent="Đã tắt Gemini. Mọi thứ vẫn chạy bằng kho có sẵn.";return}
  m.textContent="Đang thử khóa…";var c=new AbortController(),t=setTimeout(function(){c.abort()},30000);
  call({contents:[{role:"user",parts:[{text:"Trả lời đúng một chữ: được"}]}]},CFG.model,c.signal).then(function(){m.textContent="Khóa dùng được, AI đã bật."},function(e){m.textContent=(ERR[e.k]||ERR.time)+" Chatbot vẫn trả lời từ kho tri thức."}).then(function(){clearTimeout(t)})};
$("k-del").onclick=function(){$("k-key").value="";saveCfg();$("k-msg").textContent="Đã xóa khóa khỏi trình duyệt này."};
/* ---- Kiểm thử, xuất dữ liệu ---- */
var LAST=[];
function pct(r){var k=r.filter(function(x){return x.ok}).length;return k+"/"+r.length+" ("+(k/r.length*100).toFixed(1).replace(".",",")+"%)"}
$("runtest").onclick=function(){LAST=[];var o=$("tout");o.textContent="";SETS.forEach(function(s){var r=evalSet(s[1]);r.forEach(function(x){x.set=s[0];LAST.push(x)});var k=r.filter(function(x){return x.ok}).length,d=document.createElement("div");d.className="bar";d.innerHTML="<span><b></b><em></em></span><i></i>";d.querySelector("b").textContent=s[0];d.querySelector("em").textContent=pct(r);d.lastChild.style.setProperty("--w",k/r.length*100+"%");o.appendChild(d)});var h=document.createElement("p");h.className="hint";h.textContent="Đo việc tìm đúng mục, không đo chất lượng câu AI viết. Chỉ hàng đầu là câu bot chưa từng học; ba hàng sau đã dùng để dạy bot.";o.appendChild(h);$("dltest").disabled=false};
function csv(rows){return rows.map(function(r){return r.map(function(c){c=String(c==null?"":c);if(/^[=+\-@]/.test(c))c="'"+c;return'"'+c.replace(/"/g,'""')+'"'}).join(",")}).join("\r\n")}
$("dltest").onclick=function(){save("ket-qua-kiem-thu.csv",csv([["Bộ","Câu hỏi","Mục đúng","Bot chọn","Kết quả","3 mục gần nhất"]].concat(LAST.map(function(x){return[x.set,x.q,x.want,x.got,x.ok?"Đúng":"Sai",x.top3.join(" ")]}))),"text/csv")};
$("dlchat").onclick=function(){save("hoi-thoai.csv",csv([["Thời gian","Ai nói","Nội dung","Bot hiểu là","Điểm khớp","Đánh giá","Nguồn"]].concat(H.map(function(m){return[m.at,m.w==="u"?"Người dùng":"Chatbot",m.t,m.route,m.score,m.fb,(m.meta||{}).src]}))),"text/csv")};
$("dlkb").onclick=function(){save("kho-tri-thuc.csv",csv([["Mã","Nhóm","Tiêu đề","Nội dung","Ví dụ","Từ khóa","Nguồn"]].concat(KB.map(function(d){return[d.id,d.g,d.t,d.a,d.ex,d.k.split("|").join(", "),d.s.length?d.s.map(function(s){return s[1]}).join(" "):"Tự soạn"]}))),"text/csv")};
$("clear").onclick=function(){if(busy)busy();H=[];st={topic:null,pend:null,n:0,fb:[0,0]};persist();log.textContent="";side();welcome()};
/* ---- Khởi động ---- */
function grow(){var i=$("in");i.style.height="46px";i.style.height=Math.min(i.scrollHeight+2,150)+"px"}
$("in").oninput=grow;$("in").onkeydown=function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();if(!busy)sendMsg()}};
$("f").onsubmit=function(e){e.preventDefault();sendMsg()};
[["Làm trọn bộ 7 ngày","Làm trọn bộ 7 ngày cho quán cà phê"],["Viết caption","Viết caption cho quán trà sữa"],["Cho ý tưởng","Cho ý tưởng"],["Kịch bản video","Kịch bản video ngắn gồm những phần nào?"],["Luật quảng cáo","Quảng cáo có phải ghi rõ là quảng cáo không?"],["Nhãn AI","Video làm bằng AI có phải gắn nhãn không?"],["Lịch đăng bài","Lên lịch đăng bài trong tuần thế nào?"]].forEach(function(c){btn($("chips"),c[0],function(){submit(c[1])})});
function welcome(){say("b","Chào bạn! "+HELP+"\n\nBạn đang bán gì, hay muốn viết về điều gì?",null,true)}
build();$("brief").onsubmit=function(e){e.preventDefault()};side();kbList();welcome();H.forEach(function(m){say(m.w,m.t,m.meta,true)});
fillForm();redraw();requestAnimationFrame(loop);go(load("sn-view",sessionStorage)||"studio");
if(document.fonts&&document.fonts.ready)document.fonts.load("800 40px \"Be Vietnam Pro\"").then(redraw,function(){});
