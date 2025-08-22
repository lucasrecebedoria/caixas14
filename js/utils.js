export const ADMINS = ["4144","70029","6266"];
export function money(n){return (Number(n)||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}
export function todayKey(d=new Date()){return d.toISOString().slice(0,10);}
export function emailFromMat(m){return `${String(m).trim()}@movebuss.local`; }
export function matriculaFromEmail(e){return String(e||'').split('@')[0];}
export function qs(id){return document.getElementById(id);}
export function toast(msg){ alert(msg); }

export function printThermalRecibo({validador, prefixo, bordos, valor, matriculaMotorista, matriculaRecebedor}){
  const html = `<!doctype html>
  <html><head><meta charset="utf-8"><title>Recibo</title>
  <style>
  body{font:14px monospace;margin:0;padding:10px}
  .center{text-align:center}
  .line{border-top:1px dashed #000;margin:8px 0}
  </style></head><body onload="window.print();window.close();">
  <div class="center"><strong>RECIBO DE PAGAMENTO MANUAL</strong></div>
  <div class="line"></div>
  <div>Tipo de validador: ${validador}</div>
  <div>PREFIXO: 55${String(prefixo).padStart(3,'0')}</div>
  <div>QUANTIDADE BORDOS: ${bordos}</div>
  <div>VALOR: R$ ${Number(valor).toFixed(2)}</div>
  <div>MATRICULA MOTORISTA: ${matriculaMotorista}</div>
  <div>MATRICULA RECEBEDOR: ${matriculaRecebedor}</div>
  <div class="line"></div>
  <div>ASSINATURA RECEBEDOR: _____________________</div>
  </body></html>`;
  const w = window.open("", "_blank", "width=320,height=600");
  w.document.write(html); w.document.close();
}
