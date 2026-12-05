// ===============================================
// Coruja Espacial - GameDev Web
// Aula 7: Mecânicas de jogo, trilha sonora e áudio
// Entrega: sistema de ataque (disparos em array + sons + música)
// ===============================================

const tela = document.getElementById("tela");
const ctx = tela.getContext("2d");
const LARGURA = tela.width;
const ALTURA = tela.height;

const fundo = new Image();
fundo.src = "assets/img/fundo.png";
const nave = new Image();
nave.src = "assets/img/nave-sprite.png"; // 4 quadros de 64x64 lado a lado (chama do motor)
const imgAsteroide = new Image();
imgAsteroide.src = "assets/img/asteroide.png"; // 4 quadros de 48x48 (asteroide girando)

// ---- ÁUDIO ----
const somTiro = new Audio("assets/audio/tiro.wav");
const musica = new Audio("assets/audio/musica.wav");
musica.loop = true;   // repete a trilha sem parar
musica.volume = 0.35;
let musicaIniciada = false;

// Navegadores bloqueiam som automático: a música só pode começar
// depois de uma interação do usuário (primeira tecla pressionada).
function iniciarMusica() {
  if (!musicaIniciada) {
    musica.play().catch(() => {});
    musicaIniciada = true;
  }
}

function tocarTiro() {
  const s = somTiro.cloneNode(); // clone = vários tiros podem soar juntos
  s.volume = 0.5;
  s.play().catch(() => {});
}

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
  frame: Math.floor(Math.random() * 4), // cada asteroide começa num quadro diferente
  tempoFrame: 0,
}));

const jogador = {
  x: LARGURA / 2 - 32,
  y: ALTURA - 90,
  largura: 64,
  altura: 64,
  velocidade: 320, // pixels por segundo
  // ---- animação por spritesheet ----
  frame: 0,          // quadro atual (0 a 3)
  totalFrames: 4,
  tempoFrame: 0,     // tempo acumulado no quadro atual
  duracaoFrame: 0.08, // troca de quadro a cada 80ms
  recargaTiro: 0      // tempo que falta para poder atirar de novo
};

// ---- ENTIDADES: todos os tiros ativos ficam num ARRAY ----
let tiros = [];
const INTERVALO_TIRO = 0.22; // segundos entre um tiro e outro

function atirar() {
  if (jogador.recargaTiro > 0) return; // ainda recarregando
  tiros.push({
    x: jogador.x + jogador.largura / 2 - 3, // sai do centro da nave
    y: jogador.y,
    largura: 6,
    altura: 16,
    vel: 520,
  });
  jogador.recargaTiro = INTERVALO_TIRO;
  tocarTiro();
}

function atualizarTiros(dt) {
  for (const t of tiros) t.y -= t.vel * dt; // sobem
  // remove do array os tiros que saíram da tela (gerenciamento de entidades)
  tiros = tiros.filter((t) => t.y + t.altura > 0);
}

// Avança o quadro de uma animação de acordo com o tempo (independe do FPS)
function animar(obj, dt, duracao, total) {
  obj.tempoFrame += dt;
  if (obj.tempoFrame >= duracao) {
    obj.frame = (obj.frame + 1) % total;
    obj.tempoFrame = 0;
  }
}

// ---- CONTROLES ----
// Guardamos quais teclas estão pressionadas AGORA.
// keydown marca true, keyup marca false. Assim o movimento é contínuo e suave,
// e dá para apertar duas teclas ao mesmo tempo (diagonal).
const teclas = {};

document.addEventListener("keydown", (evento) => {
  teclas[evento.code] = true;
  iniciarMusica();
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
    animar(a, dt, 0.12, 4);
  }
  moverJogador(dt);
  animar(jogador, dt, jogador.duracaoFrame, jogador.totalFrames);

  jogador.recargaTiro = Math.max(0, jogador.recargaTiro - dt);
  if (teclas["Space"]) atirar();
  atualizarTiros(dt);
}

function desenhar() {
  ctx.clearRect(0, 0, LARGURA, ALTURA);
  ctx.drawImage(fundo, 0, fundoY, LARGURA, ALTURA);
  ctx.drawImage(fundo, 0, fundoY - ALTURA, LARGURA, ALTURA);
  ctx.fillStyle = "#ffffff";
  for (const e of estrelas) ctx.fillRect(e.x, e.y, 2, 2);
  // drawImage com 9 parâmetros: (imagem, sx, sy, sLarg, sAlt, dx, dy, dLarg, dAlt)
  // sx/sy/sLarg/sAlt = RECORTE dentro da spritesheet; dx/dy/dLarg/dAlt = onde desenhar
  for (const a of asteroides) {
    ctx.drawImage(imgAsteroide, a.frame * 48, 0, 48, 48, a.x, a.y, 48, 48);
  }
  // tiros (laser amarelo com brilho)
  ctx.fillStyle = "#ffe14d";
  ctx.shadowColor = "#ffb300";
  ctx.shadowBlur = 8;
  for (const t of tiros) ctx.fillRect(t.x, t.y, t.largura, t.altura);
  ctx.shadowBlur = 0;

  ctx.drawImage(
    nave,
    jogador.frame * 64, 0, 64, 64,                       // recorte do quadro atual
    jogador.x, jogador.y, jogador.largura, jogador.altura // posição na tela
  );

  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.font = "14px 'Trebuchet MS', Arial";
  ctx.fillText("Setas/WASD movem  •  Espaço atira", 12, 22);
  ctx.fillText(`Tiros na tela: ${tiros.length}`, 12, 42);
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
