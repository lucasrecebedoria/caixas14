import { app } from "./firebase-config.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, addDoc, collection, query, where, getDocs, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { todayKey, printThermalRecibo } from "./utils.js";

const auth = getAuth(app);
const db = getFirestore(app);

let perfil=null, caixa=null;

onAuthStateChanged(auth, async (u)=>{
  if(!u){ location.href="login.html"; return; }
  const s = await getDoc(doc(db,"usuarios",u.uid));
  if(!s.exists()){ location.href="login.html"; return; }
  perfil = s.data();
  document.getElementById("userBadge").textContent = `${perfil.nome} (${perfil.matricula})`;

  // verificar caixa aberto
  const q = query(collection(db,"caixas"), where("uid","==",u.uid), where("status","==","aberto"), where("dia","==",todayKey()));
  const ss = await getDocs(q);
  if(ss.empty){
    document.getElementById("bloqueio").classList.remove("hidden");
    document.getElementById("formAb").classList.add("hidden");
  }else{
    caixa = { id:ss.docs[0].id, ...ss.docs[0].data() };
    document.getElementById("bloqueio").classList.add("hidden");
    document.getElementById("formAb").classList.remove("hidden");
  }
});

const bordos = document.getElementById("bordos");
const valor = document.getElementById("valor");
function calc(){ valor.value = (Number(bordos.value||0)*5).toFixed(2); }
bordos.addEventListener("input", calc); calc();
document.getElementById("data").valueAsDate = new Date();

document.getElementById("formAb").addEventListener("submit", async (e)=>{
  e.preventDefault();
  if(!caixa){ alert("Abra um caixa para lançar."); return; }
  const validador = document.getElementById("validador").value;
  const bordosVal = Number(document.getElementById("bordos").value);
  const valorNum = bordosVal*5;
  const prefixo = document.getElementById("prefixo").value.padStart(3,"0");
  const data = document.getElementById("data").value;
  const matMotorista = document.getElementById("matMotorista").value.trim();
  try{
    const docRef = await addDoc(collection(db,"relatorios"),{
      type:"abastecimento",
      caixaId: caixa.id,
      uid: auth.currentUser.uid,
      matricula: perfil.matricula,
      nome: perfil.nome,
      validador, bordos: bordosVal, valor: valorNum, prefixo: `55${prefixo}`,
      data, createdAt: serverTimestamp()
    });
    // atualizar totais do caixa (lazy, pode ser recalculado no relatório)
    printThermalRecibo({
      validador,
      prefixo,
      bordos: bordosVal,
      valor: valorNum,
      matriculaMotorista: matMotorista,
      matriculaRecebedor: perfil.matricula
    });
    alert("Abastecimento salvo.");
    e.target.reset(); document.getElementById("data").valueAsDate = new Date(); calc();
  }catch(err){
    console.error(err); alert("Erro ao salvar: " + err.message);
  }
});
