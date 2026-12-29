const {chromium}=require("playwright"),fs=require("fs");(async()=>{const b=await chromium.launch(),errs=[],net=[];
const mk=async(o)=>{const c=await b.newContext({acceptDownloads:true,...o}),p=await c.newPage();p.on("pageerror",e=>errs.push(e.stack.slice(0,300)));p.on("console",m=>m.type()==="error"&&errs.push(m.text()));p.on("request",r=>!/^(file|data|blob)/.test(r.url())&&net.push(r.url()));await p.goto("file://"+__dirname+"/../index.html");await p.waitForTimeout(500);return p};
const p=await mk({viewport:{width:1360,height:850}});await p.screenshot({path:"/tmp/s1.png"});
await p.locator(".day").nth(2).click();await p.waitForTimeout(2200);await p.screenshot({path:"/tmp/s2.png"});
await p.fill("#b-p","phở bò tái lăn");console.log("dữ kiện mẫu đã xóa:",JSON.stringify(await p.inputValue("#b-facts")));await p.fill("#b-brand","Phở Cô Ba");await p.fill("#b-aud","dân văn phòng");await p.fill("#b-price","55.000đ");await p.fill("#b-facts","Nước dùng ninh từ 3 giờ sáng\nThịt thái khi khách gọi");await p.click("#b-go");await p.waitForTimeout(300);
await p.locator(".day").nth(1).click();await p.evaluate(()=>document.querySelector("#v-studio").scrollTo(0,9999));await p.waitForTimeout(200);await p.screenshot({path:"/tmp/s3.png"});
for(let i=0;i<7;i++){await p.locator(".day").nth(i).click();if(i===0||i===5)console.log("NGÀY",i+1,JSON.stringify(await p.inputValue("#d-cap")));console.log(i+1,await p.innerText("#d-score"))}
const[z]=await Promise.all([p.waitForEvent("download"),p.click("#b-zip")]);await z.saveAs("/tmp/bo.zip");
await p.locator(".day").nth(2).click();await p.waitForTimeout(200);const[v]=await Promise.all([p.waitForEvent("download",{timeout:30000}),p.click("#b-vid")]);await v.saveAs("/tmp/"+v.suggestedFilename());console.log("video",v.suggestedFilename(),await p.innerText("#st-msg"));
console.log("LỖI",errs,"MẠNG",net);await b.close()})()
