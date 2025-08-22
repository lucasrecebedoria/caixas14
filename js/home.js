import { app } from "./firebase-config.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, addDoc, doc, getDoc, setDoc, updateDoc, query, where, getDocs, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { ADMINS, todayKey } from "./utils.js";

const auth = getAuth(app);
const db = getFirestore(app);

let perfil=null, caixaAtual=null;

function setBadge(role, nome, mat){
  const badge = document.getElementById("userBadge");
  badge.textContent = `${nome} (${mat})${role==='admin'?' • ADMIN':''}`;
  badge.className = `badge ${role==='admin'?'gold':'green'}`;
  document.getElementById("usersLink").classList.toggle("hidden", role!=='admin');
}

onAuthStateChanged(auth, async (u)=>{
  if(!u){ location.href='login.html'; return; }
  // load/ensure profile
  const ref = doc(db, "usuarios", u.uid);
  const snap = await getDoc(ref);
  if(snap.exists()){
    perfil = snap.data();
  }else{
    const mat = u.email.split('@')[0];
    const role = ADMINS.includes(mat) ? "admin":"user";
    perfil = { uid:u.uid, matricula:mat, nome:"Usuário", email:u.email, role, createdAt: serverTimestamp() };
    await setDoc(ref, perfil);
  }
  setBadge(perfil.role, perfil.nome, perfil.matricula);
  document.getElementById("hoje").textContent = new Date().toLocaleDateString('pt-BR');
  await carregarCaixaAberto(u.uid);
});

async function carregarCaixaAberto(uid){
  const q = query(collection(db,"caixas"),
    where("uid","==",uid), where("status","==","aberto"), where("dia","==", todayKey())
  );
  const ss = await getDocs(q);
  caixaAtual = ss.empty ? null : { id:ss.docs[0].id, ...ss.docs[0].data() };
  atualizarUI();
}
function atualizarUI(){
  document.getElementById("situacao").textContent = caixaAtual? "Aberto":"Fechado";
  document.getElementById("caixaId").textContent = caixaAtual? caixaAtual.id : "—";
  document.getElementById("goAbastecer").classList.toggle("hidden", !caixaAtual);
}
document.getElementById("abrirCaixa").addEventListener("click", async ()=>{
  if(caixaAtual){ alert("Já existe um caixa aberto hoje."); return; }
  if(!perfil){ alert("Perfil não carregado."); return; }
  const ref = await addDoc(collection(db,"caixas"),{
    uid:auth.currentUser.uid, matricula:perfil.matricula, nome:perfil.nome,
    dia: todayKey(), status:"aberto", abertura: serverTimestamp(),
    totais:{ bruto:0, sangria:0, liquido:0 }
  });
  caixaAtual = { id: ref.id };
  atualizarUI();
  alert("Caixa aberto.");
});
document.getElementById("fecharCaixa").addEventListener("click", async ()=>{
  if(!caixaAtual){ alert("Nenhum caixa aberto."); return; }
  await updateDoc(doc(db,"caixas",caixaAtual.id), { status:"fechado", fechamento: serverTimestamp() });
  caixaAtual=null; atualizarUI(); alert("Caixa fechado.");
});
document.getElementById("logoutLink").addEventListener("click", async (e)=>{
  e.preventDefault(); await signOut(auth); location.href="login.html";
});
// menu toggle
document.querySelector(".menu-btn").addEventListener("click", ()=>{
  document.querySelector(".menu").classList.toggle("open");
});
