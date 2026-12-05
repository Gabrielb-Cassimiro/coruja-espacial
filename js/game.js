// ===============================================
// Coruja Espacial - GameDev Web
// Aula 3: Imagens e elementos gráficos
// Entrega: cenário com personagem usando drawImage()
// ===============================================

const tela = document.getElementById("tela");
const ctx = tela.getContext("2d");
const LARGURA = tela.width;
const ALTURA = tela.height;

// Cria um objeto Image e define o caminho do arquivo
const fundo = new Image();
fundo.src = "assets/img/fundo.png";

const nave = new Image();
nave.src = "assets/img/nave.png";

// Só podemos desenhar depois que TODAS as imagens terminarem de carregar
let carregadas = 0;
function aoCarregar() {
  carregadas++;
  if (carregadas === 2) desenharCena();
}
fundo.onload = aoCarregar;
nave.onload = aoCarregar;

function desenharCena() {
  // drawImage(imagem, x, y, largura, altura) -> fundo esticado no canvas inteiro
  ctx.drawImage(fundo, 0, 0, LARGURA, ALTURA);

  // Personagem principal, no tamanho original (64x64), centralizado embaixo
  const naveX = LARGURA / 2 - nave.width / 2;
  const naveY = ALTURA - nave.height - 20;
  ctx.drawImage(nave, naveX, naveY);

  // A mesma imagem com ESCALA diferente: corujas "ao longe" (menores)
  ctx.globalAlpha = 0.6;
  ctx.drawImage(nave, 120, 140, 32, 32);   // metade do tamanho
  ctx.drawImage(nave, 640, 180, 40, 40);
  ctx.globalAlpha = 1;

  // Versão ampliada (escala 1.5x) como "logo" no topo
  ctx.drawImage(nave, LARGURA - 110, 10, 96, 96);

  ctx.fillStyle = "#ffffff";
  ctx.font = "18px 'Trebuchet MS', Arial";
  ctx.textAlign = "left";
  ctx.fillText("Coruja Espacial - cenário com personagem", 16, 30);
}
