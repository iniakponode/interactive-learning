const { JSDOM, VirtualConsole } = require("jsdom");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
async function main() {
 const html = fs.readFileSync(path.join(__dirname, "../../docs/instructor.html"), "utf8");
 const logs = new VirtualConsole();
 const errors = [];
 logs.on("jsdomError", (error) => errors.push(error.message));
 const dom = new JSDOM(html, { url:"https://portal-test.invalid/instructor.html", runScripts:"outside-only", virtualConsole:logs });
 try {
 const {window} = dom;
 const {document} = window;
 window.matchMedia = () => ({matches:false});
 // Stub Firebase transport; the separate emulator suite executes the rules.
 const script = [...document.scripts].find((s) => !s.src);
 (function () {
  const synthetic = [
   ["a",{studentName:"Student A",matricNumber:"DEMO-A",allowedCourses:["csc817"],active:true,boundDeviceId:"fake-device-a"}],
   ["b",{studentName:"Student B",matricNumber:"DEMO-B",allowedCourses:["cpp"],active:true,boundDeviceId:"fake-device-b"}],
   ["shared",{studentName:"Shared student",matricNumber:"DEMO-S",allowedCourses:["csc817","cpp"],active:true,boundDeviceId:"fake-device-ab"}]
  ];
  window.calls = [];
  window.profile = {active:true,role:"lecturer",assignedCourses:["csc817"]};
  const snap=(data)=>{ const docs=data.map(([id,d])=>({id,data:()=>d})); return {docs,forEach(fn){docs.forEach(fn)}}; };
  const runtime={
   enabled:true, db:{}, auth:{authStateReady:async()=>{},currentUser:{uid:"synthetic"}},
   fsMod:{
    collection:(_db,name)=>({name}),doc:(_db,name,id)=>({name,id}),
    getDocFromServer:async()=>({data:()=>window.profile}),
    where:(field,op,value)=>({field,op,value}),
    query:(col,filter)=>({...col,filter}),
    getDocsFromServer:async(ref)=>{
     if(ref.name!=="student_credentials") return snap([]);
     window.calls.push(ref.filter?.value??"all");
     if(window.failRoster) throw Error("Denied");
     return snap(ref.filter?synthetic.filter(([,d])=>d.allowedCourses.includes(ref.filter.value)):synthetic);
    },
    getDocs:async()=>snap([])
   }
  };
  window.CSPortalAuth={ALL_COURSE_IDS:["csc817","cpp"],COURSE_LABELS:{csc817:"Course A",cpp:"Course B"},getSession:()=>({name:"Staff demo",role:"lecturer",unlockedCourses:["csc817"]}),isStaff:()=>true,loadFirebaseRuntime:async()=>runtime,loadPublicVisits:async()=>[]};
 })();
 window.eval(script.textContent);
 const tbody = document.getElementById("creds-tbody");
 const waitText = async (text) => {
   for (let attempt = 0; attempt < 60 && !tbody.textContent.includes(text); attempt += 1) {
     await new Promise((resolve) => setTimeout(resolve, 10));
   }
   assert.ok(tbody.textContent.includes(text), text + " was not displayed");
 };
 await waitText("Student A");
 assert.ok(!tbody.textContent.includes("Student B"));
 assert.equal(tbody.querySelector('[data-reset-id="shared"]').disabled,true);
 assert.equal(tbody.querySelector('[data-reset-id="a"]').disabled,false);
 assert.deepEqual(window.calls,["csc817"]);
 window.failRoster = true;
 document.getElementById("refresh-creds-btn").click();
 await waitText("Could not load the student list.");
 assert.ok(!tbody.textContent.includes("Student A"));
 window.failRoster = false;
 window.profile = {role:"assistant",active:true,assignedCourses:["cpp"]};
 document.getElementById("refresh-creds-btn").click();
 await waitText("Student B");
 assert.equal(tbody.querySelectorAll("[data-toggle-id]").length,0);
 assert.ok(!tbody.textContent.includes("Student A"));
 assert.deepEqual(window.calls,["csc817","csc817","cpp"]);
 assert.deepEqual(errors,[]);
 console.log("Dashboard DOM: lecturer and TA use scoped server reads; shared reset disabled; failed refresh clears old rows.");
 } finally { dom.window.close(); }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
