import { app } from "./firebase-config.js";
import { getAuth, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { emailFromMat, ADMINS } from "./utils.js";

const auth = getAuth(app);
const db = getFirestore(app);

document.getElementById("registerForm").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const matricula = document.getElementById("matricula").value.trim();
  const nome = document.getElementById("nome").value.trim();
  const senha = document.getElementById("senha").value.trim();
  const email = emailFromMat(matricula);
  try{
    const cred = await createUserWithEmailAndPassword(auth, email, senha);
    await setDoc(doc(db,"usuarios", cred.user.uid), {
      uid: cred.user.uid, matricula, nome, email,
      role: ADMINS.includes(matricula)? "admin":"user",
      createdAt: serverTimestamp()
    });
    alert("Usuário registrado com sucesso!");
    location.href="login.html";
  }catch(err){ console.error(err); alert("Erro ao registrar: " + err.message); }
});
