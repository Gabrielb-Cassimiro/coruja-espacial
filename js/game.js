// ===============================================
// Coruja Espacial - GameDev Web
// Aula 2: Fundamentos do Canvas
// Entrega: primeiro cenário desenhado só com formas e cores
// ===============================================

const tela = document.getElementById("tela");
const ctx = tela.getContext("2d"); // contexto 2D: é por ele que desenhamos
const LARGURA = tela.width;   // 800
const ALTURA = tela.height;   // 450
// Lembrete: o ponto (0, 0) fica no canto SUPERIOR esquerdo.
// X cresce para a direita e Y cresce para BAIXO.

// 1) Céu do espaço com gradiente
const ceu = ctx.createLinearGradient(0, 0, 0, ALTURA);
ceu.addColorStop(0, "#07051a");
ceu.addColorStop(1, "#2a1a55");
ctx.fillStyle = ceu;
ctx.fillRect(0, 0, LARGURA, ALTURA);

// 2) Estrelas: pequenos retângulos em posições aleatórias
ctx.fillStyle = "#ffffff";
for (let i = 0; i < 150; i++) {
  const x = Math.random() * LARGURA;
  const y = Math.random() * ALTURA;
  const tamanho = Math.random() < 0.85 ? 1 : 2;
  ctx.fillRect(x, y, tamanho, tamanho);
}

// 3) Planeta (círculo com arc) no canto inferior esquerdo
ctx.beginPath();
ctx.arc(140, 380, 80, 0, Math.PI * 2);
ctx.fillStyle = "#e8782a";
ctx.fill();
ctx.lineWidth = 3;
ctx.strokeStyle = "#ffaa5a";
ctx.stroke();

// 4) Anel do planeta (elipse só com contorno)
ctx.beginPath();
ctx.ellipse(140, 380, 125, 18, -0.1, 0, Math.PI * 2);
ctx.strokeStyle = "#ffd296";
ctx.lineWidth = 4;
ctx.stroke();

// 5) Lua pequena
ctx.beginPath();
ctx.arc(680, 90, 30, 0, Math.PI * 2);
ctx.fillStyle = "#cfd3e6";
ctx.fill();
ctx.beginPath();
ctx.arc(670, 82, 6, 0, Math.PI * 2);
ctx.arc(692, 100, 4, 0, Math.PI * 2);
ctx.fillStyle = "#a7acc4";
ctx.fill();

// 6) Asteroides (polígonos com moveTo/lineTo)
function asteroide(x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const raio = r * (0.8 + (i % 3) * 0.12);
    const px = x + Math.cos(ang) * raio;
    const py = y + Math.sin(ang) * raio;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = "#857060";
  ctx.fill();
}
asteroide(420, 120, 22);
asteroide(560, 230, 16);
asteroide(300, 60, 12);

// 7) Plataforma / base da nave no rodapé
ctx.fillStyle = "#3a2f73";
ctx.fillRect(330, 420, 140, 12);
ctx.fillStyle = "#ff9a2e";
ctx.fillRect(390, 405, 20, 15);

// 8) Título no cenário
ctx.fillStyle = "#ff9a2e";
ctx.font = "bold 28px 'Trebuchet MS', Arial";
ctx.textAlign = "center";
ctx.fillText("Coruja Espacial", LARGURA / 2, 40);
