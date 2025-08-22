import { app } from "./firebase-config.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, getDocs, doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const auth = getAuth(app);
const db = getFirestore(app);
let perfil=null;

onAuthStateChanged(auth, async (u)=>{
  if(!u){ location.href="login.html"; return; }
  const {getDoc} = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
  const s = await getDoc(doc(db,"usuarios",u.uid));
  if(!s.exists() || s.data().role!=='admin'){ alert("Acesso restrito a admins."); location.href="home.html"; return; }
  perfil = s.data();
  document.getElementById("userBadge").textContent = `${perfil.nome} (${perfil.matricula}) • ADMIN`;
  listar();
});

async function listar(){
  const ss = await getDocs(collection(db,"usuarios"));
  const tbody = document.querySelector("#tabUsers tbody"); tbody.innerHTML="";
  ss.forEach(d=>{
    const u = d.data();
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${u.matricula}</td><td>${u.nome||''}</td><td>${u.role}</td>
    <td><button data-id="${d.id}" data-role="${u.role}" class="trocar">Tornar ${u.role==='admin'?'USER':'ADMIN'}</button></td>`;
    tbody.appendChild(tr);
  });
  document.querySelectorAll("button.trocar").forEach(b=> b.addEventListener("click", async ()=>{
    const id=b.dataset.id, role=b.dataset.role==='admin'?'user':'admin';
    await updateDoc(doc(db,"usuarios",id), { role });
    listar();
  }));
}
