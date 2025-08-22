import { auth, db } from './firebase-config.js';
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

document.getElementById('loginBtn').addEventListener('click', async () => {
  const matricula = document.getElementById('matricula').value;
  const senha = document.getElementById('senha').value;
  const email = `${matricula}@movebuss.local`;

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, senha);
    const user = userCredential.user;

    const userDoc = doc(db, "usuarios", user.uid);
    const snap = await getDoc(userDoc);

    if (!snap.exists()) {
      await setDoc(userDoc, {
        matricula,
        nome: "",
        role: ["4144", "70029", "6266"].includes(matricula) ? "admin" : "user",
        createdAt: serverTimestamp()
      });
    }

    window.location.href = "home.html";
  } catch (error) {
    alert("Erro ao logar: " + error.message);
  }
});
