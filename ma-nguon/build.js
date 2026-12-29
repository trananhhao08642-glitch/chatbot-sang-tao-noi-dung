const fs=require("fs"),vm=require("vm"),R=f=>fs.readFileSync(__dirname+"/"+f,"utf8");
const T=vm.createContext({});vm.runInContext(R("tests-old.js"),T);
const J=f=>JSON.parse(R(f+".json")),sets=[["355 câu bot chưa từng học",[...J("gemE11"),...J("gemE12"),...J("gemE2")]],["130 câu bộ C",J("gemC")],["84 câu bộ B",J("holdout")],["90 câu của bản đầu",T.TESTS]];
const js=["/* ==== KHO TRI THỨC ==== */",R("kb.js"),R("clf.js"),R("model.js"),"var SETS="+JSON.stringify(sets).replace(/\],\[/g,"],\n[")+";",R("engine.js"),R("app.js").replace("/* ---- Khởi động ---- */",()=>R("studio.js")+"\n/* ---- Khởi động ---- */")].join("\n").replace(/<\/script/g,"<\\/script");
const html=`<!DOCTYPE html>\n<html lang="vi">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>Xưởng nội dung</title>\n<style>${R("font.css")}${R("style.css")}</style>\n</head>\n<body>\n${R("body.html")}<script>\n(function(){\n"use strict";\n${js}\n})();\n</script>\n</body>\n</html>\n`;
fs.writeFileSync(__dirname+"/../index.html",html);console.log(html.length,/AQ\.Ab|AIza/.test(html)?"CÒN KHÓA!":"không có khóa");
