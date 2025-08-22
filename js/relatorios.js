import { app } from "./firebase-config.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, getDocs, query, where, orderBy, doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const auth = getAuth(app);
const db = getFirestore(app);
let perfil=null;

function csvEscape(v){ if(v==null)return ""; const s=String(v); return /[",;\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s; }

onAuthStateChanged(auth, async (u)=>{
  if(!u){ location.href="login.html"; return; }
  const s = await getDocs(query(collection(db,"usuarios"), where("uid","==",u.uid))); // fallback
  const ref = doc(db,"usuarios",u.uid); const r=await (await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js")).getDoc(ref);
  perfil = r.exists()? r.data() : null;
  document.getElementById("userBadge").textContent = perfil? `${perfil.nome} (${perfil.matricula})` : u.email;
  document.getElementById("fdata").valueAsDate = new Date();
  filtrar();
});

async function filtrar(){
  const d = document.getElementById("fdata").value;
  const me = document.getElementById("fme").value === "1";
  const q = query(collection(db,"relatorios"), where("data","==", d));
  const ss = await getDocs(q);
  const tbody = document.querySelector("#tab tbody");
  tbody.innerHTML = "";
  let total=0, totalSangria=0;
  ss.forEach(docu=>{
    const r = docu.data(); if(me && perfil && r.matricula !== perfil.matricula) return;
    const tr = document.createElement("tr");
    const v = r.type==="abastecimento" ? r.valor : 0;
    const sang = r.type==="sangria" ? r.valor : 0;
    total += v; totalSangria += sang;
    tr.innerHTML = `<td>${r.createdAt?.toDate?.().toLocaleTimeString?.('pt-BR')||''}</td>
      <td>${r.matricula||''}</td>
      <td>${r.type}</td>
      <td>${r.prefixo||''}</td>
      <td>${r.validador||''}</td>
      <td>${r.bordos||''}</td>
      <td>${(r.valor||0).toFixed? r.valor.toFixed(2): r.valor}</td>
      <td>${r.type==='sangria' ? (r.aprovado?'Aprovada':'Pendente') : ''}</td>
      <td>${r.type==='sangria' && perfil?.role==='admin' ?
        '<button data-id="'+docu.id+'" class="aprovar">Aprovar</button>' : ''}</td>`;
    tbody.appendChild(tr);
  });
  const liquido = total - totalSangria;
  document.getElementById("totais").textContent = `Total lançado: R$ ${total.toFixed(2)} • Sangrias: R$ ${totalSangria.toFixed(2)} • Valor pós sangria: R$ ${liquido.toFixed(2)}`;

  // bind aprovar
  document.querySelectorAll("button.aprovar").forEach(btn=>{
    btn.addEventListener("click", async ()=>{
      await updateDoc(doc(db,"relatorios", btn.dataset.id), { aprovado:true });
      filtrar();
    });
  });
}

document.getElementById("filtrar").addEventListener("click", filtrar);
document.getElementById("exportCsv").addEventListener("click", ()=>{
  const rows=[["Hora","Matrícula","Tipo","Prefixo","Validador","Bordos","Valor","Sangria"]];
  document.querySelectorAll("#tab tbody tr").forEach(tr=>{
    const cols=[...tr.children].slice(0,8).map(td=>td.textContent);
    rows.push(cols);
  });
  const csv = rows.map(r=>r.map(csvEscape).join(";")).join("\n");
  const blob = new Blob([csv], {type:"text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href=url; a.download="relatorio.csv"; a.click();
  URL.revokeObjectURL(url);
});
document.getElementById("imprimir").addEventListener("click", ()=> window.print());
