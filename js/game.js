// ===============================================
// Coruja Espacial - GameDev Web
// Aula 1: GameDev e preparação do ambiente
// Entrega: primeira página do projeto (HTML + CSS + JS ligados)
// ===============================================

console.log("Coruja Espacial carregado! HTML, CSS e JavaScript conectados.");

const tela = document.getElementById("tela");
const ctx = tela.getContext("2d");

// Mensagem inicial para confirmar que o JavaScript controla o canvas
ctx.fillStyle = "#0a0820";
ctx.fillRect(0, 0, tela.width, tela.height);

ctx.fillStyle = "#ff9a2e";
ctx.font = "bold 40px 'Trebuchet MS', Arial";
ctx.textAlign = "center";
ctx.fillText("CORUJA ESPACIAL", tela.width / 2, tela.height / 2 - 10);

ctx.fillStyle = "#b9a8e8";
ctx.font = "18px 'Trebuchet MS', Arial";
ctx.fillText("Ambiente pronto - o jogo começa na próxima aula!", tela.width / 2, tela.height / 2 + 30);
