const seed=[
{company:"Deloitte",role:"Associate Analyst",location:"Bengaluru",status:"Interview",date:"2026-11-27"},
{company:"American Express",role:"Business Analyst – Data Analytics",location:"Gurugram",status:"Screening",date:"2026-11-24"},
{company:"Enigma Health Solutions",role:"Data Analyst",location:"Hyderabad",status:"Applied",date:"2026-11-21"},
{company:"IBM",role:"Associate System Engineer",location:"India",status:"Applied",date:"2026-11-18"},
{company:"Cognizant",role:"Programmer Analyst",location:"Hyderabad",status:"Rejected",date:"2026-11-12"}
];
let data=JSON.parse(localStorage.getItem("careerpulse")||"null")||seed;
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&#92;",""":"&quot;","'":"&#39;"}[m]));
function save(){localStorage.setItem("careerpulse",JSON.stringify(data))}
function pct(a,b){return b?Math.round(a/b*100):0}
function health(total,res,int,offers){if(!total)return["—","Add your first application"];const score=Math.min(100,Math.round((res/total)*45+(int/total)*40+(offers/total)*15));return[score>=70?"Strong":score>=40?"Healthy":"Building",score+"% pipeline momentum"]}
function render(){
const total=data.length,res=data.filter(x=>["Screening","Interview","Offer"].includes(x.status)).length,int=data.filter(x=>["Interview","Offer"].includes(x.status)).length,offers=data.filter(x=>x.status==="Offer").length;
$("#total").textContent=total;$("#response").textContent=pct(res,total)+"%";$("#interview").textContent=pct(int,total)+"%";$("#offers").textContent=offers;
const h=health(total,res,int,offers);$("#health").textContent=h[0];$("#healthText").textContent=h[1];
const statuses=["Applied","Screening","Interview","Offer","Rejected"],counts=statuses.map(s=>data.filter(x=>x.status===s).length),max=Math.max(...counts,1);
$("#bars").innerHTML=statuses.map((s,i)=>'<div class="bar-item"><b>'+counts[i]+'</b><div class="bar" style="height:'+Math.max(8,counts[i]/max*145)+'px"></div><span>'+s+'</span></div>').join("");
const queue=data.filter(x=>["Interview","Screening"].includes(x.status)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);
$("#priority").innerHTML=queue.length?queue.map(x=>'<div class="priority"><b><span class="dot"></span>'+esc(x.company)+' — '+esc(x.role)+'</b><p>'+esc(x.status==="Interview"?"Prepare interview":"Follow up with recruiter")+'</p></div>').join(""):'<div class="priority"><b>✓ No urgent follow-ups</b><p>Your pipeline is clear. Add applications to keep momentum.</p></div>';
table()
}
function table(){
const q=$("#search").value.toLowerCase(),rows=data.filter(x=>(x.company+" "+x.role+" "+x.location).toLowerCase().includes(q)).sort((a,b)=>b.date.localeCompare(a.date));
$("#table").innerHTML=rows.length?rows.map(x=>'<tr><td>'+esc(x.company)+'</td><td>'+esc(x.role)+'</td><td>'+esc(x.location)+'</td><td><span class="pill '+x.status.toLowerCase()+'">'+esc(x.status)+'</span></td><td>'+esc(x.date)+'</td><td><button class="delete" onclick="removeApp('+data.indexOf(x)+')">Remove</button></td></tr>').join(""):'<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:28px">No applications match your search.</td></tr>'
}
function removeApp(i){if(confirm("Remove this application?")){data.splice(i,1);save();render()}}
$("#addBtn").onclick=()=>{$("#form").querySelector('input[name="date"]').value=new Date().toISOString().slice(0,10);$("#modal").classList.remove("hidden")}
$("#close").onclick=()=>$("#modal").classList.add("hidden");
$("#modal").onclick=e=>{if(e.target.id==="modal")$("#modal").classList.add("hidden")};
$("#form").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);data.unshift(Object.fromEntries(f));save();render();e.target.reset();$("#modal").classList.add("hidden")};
$("#search").oninput=table;
$("#exportBtn").onclick=()=>{const csv=["Company,Role,Location,Status,Applied",...data.map(x=>[x.company,x.role,x.location,x.status,x.date].map(v=>'"'+String(v).replaceAll('"','""')+'"').join(","))].join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="careerpulse-applications.csv";a.click();URL.revokeObjectURL(a.href)};
if(localStorage.getItem("careerpulse-theme")==="dark")document.body.classList.add("dark");
$("#themeBtn").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("careerpulse-theme",document.body.classList.contains("dark")?"dark":"light");$("#themeBtn").textContent=document.body.classList.contains("dark")?"☀ Light mode":"☾ Dark mode"};
render();