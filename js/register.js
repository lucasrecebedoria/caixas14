import { auth, db } from './firebase-config.js';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

document.getElementById('registerBtn').addEventListener('click', async () => {
  const matricula = document.getElementById('matricula').value;
  const nome = document.getElementById('nome').value;
  const senha = document.getElementById('senha').value;
  const email = `${matricula}@movebuss.local`;

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, senha);
    const user = userCredential.user;

    await setDoc(doc(db, "usuarios", user.uid), {
      matricula,
      nome,
      role: ["4144", "70029", "6266"].includes(matricula) ? "admin" : "user",
      createdAt: serverTimestamp()
    });

    alert("Usuário registrado com sucesso!");
    window.location.href = "login.html";

  } catch (error) {
    if (error.code === "auth/email-already-in-use") {
      const userCredential = await signInWithEmailAndPassword(auth, email, senha);
      const user = userCredential.user;

      await setDoc(doc(db, "usuarios", user.uid), {
        matricula,
        nome,
        role: ["4144", "70029", "6266"].includes(matricula) ? "admin" : "user",
        createdAt: serverTimestamp()
      });

      alert("Usuário já existia no Auth, perfil criado no Firestore!");
      window.location.href = "login.html";
    } else {
      alert("Erro ao registrar: " + error.message);
    }
  }
});
