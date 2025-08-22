import { app } from "./firebase-config.js";
import { getAuth, signInWithEmailAndPassword, setPersistence, browserLocalPersistence, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { emailFromMat, matriculaFromEmail, ADMINS } from "./utils.js";

const auth = getAuth(app);
const db = getFirestore(app);
await setPersistence(auth, browserLocalPersistence);

onAuthStateChanged(auth, async (u)=>{
  if(u){ await ensureProfile(u); location.href="home.html"; }
});

async function ensureProfile(u){
  const ref = doc(db,"usuarios",u.uid);
  const s = await getDoc(ref);
  if(!s.exists()){
    const mat = matriculaFromEmail(u.email);
    await setDoc(ref, { uid:u.uid, matricula:mat, nome:"Usuário", email:u.email,
      role: ADMINS.includes(mat) ? "admin" : "user", createdAt: serverTimestamp() });
  }
}

document.getElementById("loginForm").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const matricula = document.getElementById("matricula").value.trim();
  const senha = document.getElementById("senha").value.trim();
  try{
    const cred = await signInWithEmailAndPassword(auth, emailFromMat(matricula), senha);
    await ensureProfile(cred.user);
    location.href = "home.html";
  }catch(err){ alert("Erro ao entrar: " + err.message); }
});
