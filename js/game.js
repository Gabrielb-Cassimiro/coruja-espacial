// ===============================================
// Coruja Espacial - GameDev Web
// Aula 4: Game Loop e animação
// Entrega: objetos em movimento com requestAnimationFrame()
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
imgAsteroide.src = "assets/img/asteroide.png"; // spritesheet: usamos só o 1º quadro (48x48)

// ---- Estado do mundo ----
let fundoY = 0; // posição vertical do fundo (rolagem)

const estrelas = [];
for (let i = 0; i < 60; i++) {
  estrelas.push({
    x: Math.random() * LARGURA,
    y: Math.random() * ALTURA,
    vel: 40 + Math.random() * 120, // pixels por segundo
  });
}

const asteroides = [];
for (let i = 0; i < 5; i++) {
  asteroides.push({
    x: Math.random() * (LARGURA - 48),
    y: Math.random() * -ALTURA,
    vel: 80 + Math.random() * 120,
  });
}

const jogador = { x: LARGURA / 2 - 32, y: ALTURA - 90, flutua: 0 };

// ---- ATUALIZAR: muda as posições (lógica) ----
function atualizar(dt) {
  fundoY = (fundoY + 30 * dt) % ALTURA;

  for (const e of estrelas) {
    e.y += e.vel * dt;
    if (e.y > ALTURA) { e.y = 0; e.x = Math.random() * LARGURA; }
  }

  for (const a of asteroides) {
    a.y += a.vel * dt;
    if (a.y > ALTURA) { // saiu da tela: volta para o topo
      a.y = -48;
      a.x = Math.random() * (LARGURA - 48);
    }
  }

  // a nave "flutua" para cima e para baixo
  jogador.flutua += dt * 3;
}

// ---- RENDERIZAR: desenha o estado atual ----
function desenhar() {
  ctx.clearRect(0, 0, LARGURA, ALTURA);

  // duas cópias do fundo, uma em cima da outra = rolagem infinita
  ctx.drawImage(fundo, 0, fundoY, LARGURA, ALTURA);
  ctx.drawImage(fundo, 0, fundoY - ALTURA, LARGURA, ALTURA);

  ctx.fillStyle = "#ffffff";
  for (const e of estrelas) ctx.fillRect(e.x, e.y, 2, 2);

  for (const a of asteroides) {
    ctx.drawImage(imgAsteroide, 0, 0, 48, 48, a.x, a.y, 48, 48);
  }

  ctx.drawImage(nave, jogador.x, jogador.y + Math.sin(jogador.flutua) * 6);
}

// ---- GAME LOOP ----
let ultimoTempo = performance.now();
function loop(agora) {
  // dt = tempo entre um quadro e outro, em segundos.
  // Usar dt deixa a velocidade igual em monitores de 60Hz, 120Hz, etc.
  const dt = Math.min((agora - ultimoTempo) / 1000, 0.05);
  ultimoTempo = agora;

  atualizar(dt);
  desenhar();
  requestAnimationFrame(loop); // pede o próximo quadro ao navegador
}
requestAnimationFrame(loop);
