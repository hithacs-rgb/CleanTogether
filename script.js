const KEY = "cleantogether_reports_v1";
const VOL_KEY = "cleantogether_volunteers_v1";
const read = key => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const safe = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function stats(){
 const reports=read(KEY), volunteers=read(VOL_KEY);
 document.getElementById("reportCount").textContent=reports.length;
 document.getElementById("volunteerCount").textContent=volunteers.length;
 document.getElementById("resolvedCount").textContent=reports.filter(r=>r.done).length;
}
function render(){
 const reports=read(KEY), box=document.getElementById("reportsList");
 if(!reports.length){box.innerHTML='<p class="empty">No reports yet. Be the first to report an unclean spot!</p>';stats();return;}
 box.innerHTML=reports.map(r=>`<article class="card">${r.photo?`<img src="${r.photo}" alt="Reported place">`:""}<div class="cardbody"><h3>${safe(r.place)}</h3><p>📍 ${safe(r.location)}</p><p>${safe(r.description)}</p><b>${r.done?"✓ Cleanup marked complete":"● Awaiting community action"}</b><div><button onclick="join('${r.id}')">I'm interested</button><button onclick="complete('${r.id}')">${r.done?"Undo":"Mark complete"}</button></div></div></article>`).join("");
 stats();
}
document.getElementById("reportForm").addEventListener("submit", async e=>{
 e.preventDefault();
 const file=document.getElementById("photo").files[0];let photo="";
 if(file){if(file.size>1200000){document.getElementById("message").textContent="Please choose an image smaller than 1.2 MB.";return;}photo=await shrink(file);}
 const reports=read(KEY);
 reports.unshift({id:String(Date.now()),place:document.getElementById("place").value.trim(),location:document.getElementById("location").value.trim(),description:document.getElementById("description").value.trim(),photo,done:false});
 write(KEY,reports);e.target.reset();document.getElementById("message").textContent="Your report has been added on this device.";render();
});
function shrink(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{const c=document.createElement("canvas"),s=Math.min(700/img.width,500/img.height,1);c.width=img.width*s;c.height=img.height*s;c.getContext("2d").drawImage(img,0,0,c.width,c.height);resolve(c.toDataURL("image/jpeg",.72));};img.onerror=reject;img.src=reader.result;};reader.onerror=reject;reader.readAsDataURL(file);});}
function join(id){const v=read(VOL_KEY);if(v.includes(id)){alert("You have already shown interest in this cleanup on this device.");return;}v.push(id);write(VOL_KEY,v);alert("Thank you! Your interest has been recorded on this device.");stats();}
function complete(id){const r=read(KEY);const item=r.find(x=>x.id===id);if(item){item.done=!item.done;write(KEY,r);render();}}
render();