// ===============================================
// Coruja Espacial - GameDev Web
// Aula 5: Controles do jogador
// Entrega: personagem controlável (keydown/keyup + limites da tela)
// ===============================================

const tela = document.getElementById("tela");
const ctx = tela.getContext("2d");
const LARGURA = tela.width;
const ALTURA = tela.height;

const fundo = new Image();
fundo.src = "assets/img/fundo.png";
const nave = new Image();
nave.src = "assets/img/nave.png";
const imgAsteroide = new Image();
imgAsteroide.src = "assets/img/asteroide.png";

let fundoY = 0;
const estrelas = Array.from({ length: 60 }, () => ({
  x: Math.random() * LARGURA,
  y: Math.random() * ALTURA,
  vel: 40 + Math.random() * 120,
}));
const asteroides = Array.from({ length: 5 }, () => ({
  x: Math.random() * (LARGURA - 48),
  y: Math.random() * -ALTURA,
  vel: 80 + Math.random() * 120,
}));

const jogador = {
  x: LARGURA / 2 - 32,
  y: ALTURA - 90,
  largura: 64,
  altura: 64,
  velocidade: 320, // pixels por segundo
};

// ---- CONTROLES ----
// Guardamos quais teclas estão pressionadas AGORA.
// keydown marca true, keyup marca false. Assim o movimento é contínuo e suave,
// e dá para apertar duas teclas ao mesmo tempo (diagonal).
const teclas = {};

document.addEventListener("keydown", (evento) => {
  teclas[evento.code] = true;
  // impede a página de rolar com as setas / espaço
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(evento.code)) {
    evento.preventDefault();
  }
});

document.addEventListener("keyup", (evento) => {
  teclas[evento.code] = false;
});

function moverJogador(dt) {
  let dx = 0;
  let dy = 0;
  if (teclas["ArrowLeft"] || teclas["KeyA"]) dx -= 1;
  if (teclas["ArrowRight"] || teclas["KeyD"]) dx += 1;
  if (teclas["ArrowUp"] || teclas["KeyW"]) dy -= 1;
  if (teclas["ArrowDown"] || teclas["KeyS"]) dy += 1;

  // na diagonal, normaliza para não andar mais rápido
  if (dx !== 0 && dy !== 0) {
    dx *= Math.SQRT1_2;
    dy *= Math.SQRT1_2;
  }

  jogador.x += dx * jogador.velocidade * dt;
  jogador.y += dy * jogador.velocidade * dt;

  // LIMITES DA TELA: a nave não pode sair do canvas
  // (e só pode subir até 1/3 da altura, para ter espaço de reação)
  jogador.x = Math.max(0, Math.min(LARGURA - jogador.largura, jogador.x));
  jogador.y = Math.max(ALTURA / 3, Math.min(ALTURA - jogador.altura, jogador.y));
}

function atualizar(dt) {
  fundoY = (fundoY + 30 * dt) % ALTURA;
  for (const e of estrelas) {
    e.y += e.vel * dt;
    if (e.y > ALTURA) { e.y = 0; e.x = Math.random() * LARGURA; }
  }
  for (const a of asteroides) {
    a.y += a.vel * dt;
    if (a.y > ALTURA) { a.y = -48; a.x = Math.random() * (LARGURA - 48); }
  }
  moverJogador(dt);
}

function desenhar() {
  ctx.clearRect(0, 0, LARGURA, ALTURA);
  ctx.drawImage(fundo, 0, fundoY, LARGURA, ALTURA);
  ctx.drawImage(fundo, 0, fundoY - ALTURA, LARGURA, ALTURA);
  ctx.fillStyle = "#ffffff";
  for (const e of estrelas) ctx.fillRect(e.x, e.y, 2, 2);
  for (const a of asteroides) ctx.drawImage(imgAsteroide, 0, 0, 48, 48, a.x, a.y, 48, 48);
  ctx.drawImage(nave, jogador.x, jogador.y, jogador.largura, jogador.altura);

  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.font = "14px 'Trebuchet MS', Arial";
  ctx.fillText("Use as setas ou WASD para pilotar a coruja", 12, 22);
}

let ultimoTempo = performance.now();
function loop(agora) {
  const dt = Math.min((agora - ultimoTempo) / 1000, 0.05);
  ultimoTempo = agora;
  atualizar(dt);
  desenhar();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
