// ===============================================
// Coruja Espacial - GameDev Web
// Aula 10: Interface e regras
// Pontuação, vidas, HUD, tela de início, pausa e Game Over
// ===============================================

const tela = document.getElementById("tela");
const ctx = tela.getContext("2d");
const LARGURA = tela.width;
const ALTURA = tela.height;

// ---------- Carregamento de imagens ----------
function carregarImagem(caminho) {
  const img = new Image();
  img.src = caminho;
  return img;
}

const imagens = {
  fundo: carregarImagem("assets/img/fundo.png"),
  nave: carregarImagem("assets/img/nave-sprite.png"),
  asteroide: carregarImagem("assets/img/asteroide.png"),
  alien: carregarImagem("assets/img/alien.png"),
  explosao: carregarImagem("assets/img/explosao.png"),
  vida: carregarImagem("assets/img/vida.png"),
};

// ---------- Áudio ----------
const sons = {
  tiro: new Audio("assets/audio/tiro.wav"),
  explosao: new Audio("assets/audio/explosao.wav"),
  dano: new Audio("assets/audio/dano.wav"),
  musica: new Audio("assets/audio/musica.wav"),
};
sons.musica.loop = true;
sons.musica.volume = 0.35;

function tocar(som) {
  // clona para permitir vários tiros/explosões ao mesmo tempo
  const s = som.cloneNode();
  s.volume = 0.5;
  s.play().catch(() => {});
}

// ---------- Estados do jogo ----------
const ESTADO = { INICIO: "inicio", JOGANDO: "jogando", PAUSADO: "pausado", FIM: "fim" };
let estado = ESTADO.INICIO;

let pontos = 0;
let recorde = Number(localStorage.getItem("coruja-recorde") || 0);
let vidas = 3;
let nivel = 1;
let tempoDeJogo = 0;

// ---------- Fundo com rolagem (parallax) ----------
let fundoY = 0;
const estrelas = Array.from({ length: 60 }, () => ({
  x: Math.random() * LARGURA,
  y: Math.random() * ALTURA,
  vel: 40 + Math.random() * 120,
  tam: Math.random() < 0.8 ? 1 : 2,
}));

// ---------- Jogador ----------
const jogador = {
  x: LARGURA / 2 - 32,
  y: ALTURA - 90,
  largura: 64,
  altura: 64,
  velocidade: 320,
  frame: 0,
  tempoFrame: 0,
  invencivel: 0, // segundos de invencibilidade depois de levar dano
  recargaTiro: 0,
};

// ---------- Entidades (arrays) ----------
let tiros = [];
let inimigos = [];
let explosoes = [];
let tempoSpawn = 0;

// ---------- Controles ----------
const teclas = {};

document.addEventListener("keydown", (e) => {
  teclas[e.code] = true;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();

  if (e.code === "Enter" && (estado === ESTADO.INICIO || estado === ESTADO.FIM)) iniciarJogo();
  if (e.code === "KeyP" || e.code === "Escape") alternarPausa();
});

document.addEventListener("keyup", (e) => {
  teclas[e.code] = false;
});

function alternarPausa() {
  if (estado === ESTADO.JOGANDO) {
    estado = ESTADO.PAUSADO;
    sons.musica.pause();
  } else if (estado === ESTADO.PAUSADO) {
    estado = ESTADO.JOGANDO;
    sons.musica.play().catch(() => {});
  }
}

function iniciarJogo() {
  pontos = 0;
  vidas = 3;
  nivel = 1;
  tempoDeJogo = 0;
  tiros = [];
  inimigos = [];
  explosoes = [];
  tempoSpawn = 0;
  jogador.x = LARGURA / 2 - jogador.largura / 2;
  jogador.y = ALTURA - 90;
  jogador.invencivel = 0;
  estado = ESTADO.JOGANDO;
  sons.musica.currentTime = 0;
  sons.musica.play().catch(() => {});
}

function fimDeJogo() {
  estado = ESTADO.FIM;
  sons.musica.pause();
  if (pontos > recorde) {
    recorde = pontos;
    localStorage.setItem("coruja-recorde", String(recorde));
  }
}

// ---------- Colisão (AABB com hitbox reduzida) ----------
function hitbox(obj, margem = 0) {
  return {
    x: obj.x + margem,
    y: obj.y + margem,
    largura: obj.largura - margem * 2,
    altura: obj.altura - margem * 2,
  };
}

function colidiu(a, b) {
  return a.x < b.x + b.largura && a.x + a.largura > b.x && a.y < b.y + b.altura && a.y + a.altura > b.y;
}

// ---------- Criação de entidades ----------
function atirar() {
  if (jogador.recargaTiro > 0) return;
  tiros.push({ x: jogador.x + jogador.largura / 2 - 3, y: jogador.y, largura: 6, altura: 16, vel: 520 });
  jogador.recargaTiro = 0.22;
  tocar(sons.tiro);
}

function criarInimigo() {
  // a partir do nível 3, aparecem aliens que andam em zigue-zague
  const ehAlien = nivel >= 3 && Math.random() < 0.35;
  const tamanho = 48;
  inimigos.push({
    tipo: ehAlien ? "alien" : "asteroide",
    x: Math.random() * (LARGURA - tamanho),
    y: -tamanho,
    largura: tamanho,
    altura: tamanho,
    vel: 90 + nivel * 25 + Math.random() * 60,
    vida: ehAlien ? 2 : 1,
    pontos: ehAlien ? 25 : 10,
    baseX: 0,
    fase: Math.random() * Math.PI * 2,
    frame: 0,
    tempoFrame: 0,
  });
  inimigos[inimigos.length - 1].baseX = inimigos[inimigos.length - 1].x;
}

function criarExplosao(x, y) {
  explosoes.push({ x: x - 8, y: y - 8, frame: 0, tempoFrame: 0 });
  tocar(sons.explosao);
}

// ---------- Atualização ----------
function atualizar(dt) {
  // fundo e estrelas sempre se mexem (inclusive na tela inicial)
  fundoY = (fundoY + 30 * dt) % ALTURA;
  for (const e of estrelas) {
    e.y += e.vel * dt;
    if (e.y > ALTURA) {
      e.y = 0;
      e.x = Math.random() * LARGURA;
    }
  }

  if (estado !== ESTADO.JOGANDO) return;

  tempoDeJogo += dt;
  nivel = 1 + Math.floor(tempoDeJogo / 20); // sobe de nível a cada 20s

  // movimento do jogador
  let dx = 0;
  let dy = 0;
  if (teclas["ArrowLeft"] || teclas["KeyA"]) dx -= 1;
  if (teclas["ArrowRight"] || teclas["KeyD"]) dx += 1;
  if (teclas["ArrowUp"] || teclas["KeyW"]) dy -= 1;
  if (teclas["ArrowDown"] || teclas["KeyS"]) dy += 1;
  if (dx !== 0 && dy !== 0) {
    dx *= Math.SQRT1_2;
    dy *= Math.SQRT1_2;
  }
  jogador.x += dx * jogador.velocidade * dt;
  jogador.y += dy * jogador.velocidade * dt;
  // limites da tela
  jogador.x = Math.max(0, Math.min(LARGURA - jogador.largura, jogador.x));
  jogador.y = Math.max(ALTURA / 3, Math.min(ALTURA - jogador.altura, jogador.y));

  // animação do sprite do jogador
  jogador.tempoFrame += dt;
  if (jogador.tempoFrame > 0.08) {
    jogador.frame = (jogador.frame + 1) % 4;
    jogador.tempoFrame = 0;
  }
  jogador.recargaTiro = Math.max(0, jogador.recargaTiro - dt);
  jogador.invencivel = Math.max(0, jogador.invencivel - dt);

  if (teclas["Space"]) atirar();

  // tiros
  for (const t of tiros) t.y -= t.vel * dt;
  tiros = tiros.filter((t) => t.y + t.altura > 0);

  // geração de inimigos: fica mais rápida a cada nível
  tempoSpawn -= dt;
  if (tempoSpawn <= 0) {
    criarInimigo();
    tempoSpawn = Math.max(0.25, 1.1 - nivel * 0.12);
  }

  // inimigos
  for (const ini of inimigos) {
    ini.y += ini.vel * dt;
    if (ini.tipo === "alien") {
      ini.fase += dt * 3;
      ini.x = Math.max(0, Math.min(LARGURA - ini.largura, ini.baseX + Math.sin(ini.fase) * 80));
    }
    ini.tempoFrame += dt;
    if (ini.tempoFrame > 0.12) {
      ini.frame = (ini.frame + 1) % (ini.tipo === "alien" ? 2 : 4);
      ini.tempoFrame = 0;
    }
  }

  // colisão tiro x inimigo
  for (const t of tiros) {
    for (const ini of inimigos) {
      if (!t.removido && !ini.removido && colidiu(t, hitbox(ini, 6))) {
        t.removido = true;
        ini.vida -= 1;
        if (ini.vida <= 0) {
          ini.removido = true;
          pontos += ini.pontos;
          criarExplosao(ini.x, ini.y);
        }
      }
    }
  }

  // colisão inimigo x jogador
  for (const ini of inimigos) {
    if (!ini.removido && jogador.invencivel === 0 && colidiu(hitbox(jogador, 12), hitbox(ini, 6))) {
      ini.removido = true;
      criarExplosao(ini.x, ini.y);
      tocar(sons.dano);
      vidas -= 1;
      jogador.invencivel = 1.5;
      if (vidas <= 0) fimDeJogo();
    }
  }

  // inimigo que passou do fundo da tela tira pontos
  for (const ini of inimigos) {
    if (ini.y > ALTURA) {
      ini.removido = true;
      pontos = Math.max(0, pontos - 5);
    }
  }

  tiros = tiros.filter((t) => !t.removido);
  inimigos = inimigos.filter((i) => !i.removido);

  // explosões
  for (const ex of explosoes) {
    ex.tempoFrame += dt;
    if (ex.tempoFrame > 0.06) {
      ex.frame += 1;
      ex.tempoFrame = 0;
    }
  }
  explosoes = explosoes.filter((ex) => ex.frame < 6);
}

// ---------- Desenho ----------
function desenharFundo() {
  // a mesma imagem desenhada duas vezes dá a ilusão de rolagem infinita
  ctx.drawImage(imagens.fundo, 0, fundoY, LARGURA, ALTURA);
  ctx.drawImage(imagens.fundo, 0, fundoY - ALTURA, LARGURA, ALTURA);
  ctx.fillStyle = "#ffffff";
  for (const e of estrelas) ctx.fillRect(e.x, e.y, e.tam, e.tam);
}

function desenharJogador() {
  // pisca enquanto está invencível
  if (jogador.invencivel > 0 && Math.floor(jogador.invencivel * 10) % 2 === 0) return;
  ctx.drawImage(imagens.nave, jogador.frame * 64, 0, 64, 64, jogador.x, jogador.y, jogador.largura, jogador.altura);
}

function desenharEntidades() {
  ctx.fillStyle = "#ffe14d";
  for (const t of tiros) {
    ctx.fillRect(t.x, t.y, t.largura, t.altura);
  }
  for (const ini of inimigos) {
    const img = ini.tipo === "alien" ? imagens.alien : imagens.asteroide;
    ctx.drawImage(img, ini.frame * 48, 0, 48, 48, ini.x, ini.y, ini.largura, ini.altura);
  }
  for (const ex of explosoes) {
    ctx.drawImage(imagens.explosao, ex.frame * 64, 0, 64, 64, ex.x, ex.y, 64, 64);
  }
}

function desenharHUD() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.fillRect(0, 0, LARGURA, 36);

  ctx.font = "bold 18px 'Trebuchet MS', Arial";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(`Pontos: ${pontos}`, 12, 18);

  ctx.textAlign = "center";
  ctx.fillStyle = "#ff9a2e";
  ctx.fillText(`Nível ${nivel}`, LARGURA / 2, 18);

  for (let i = 0; i < vidas; i++) {
    ctx.drawImage(imagens.vida, LARGURA - 30 - i * 26, 8, 20, 20);
  }
}

function textoCentral(titulo, linhas) {
  ctx.fillStyle = "rgba(5, 3, 20, 0.7)";
  ctx.fillRect(0, 0, LARGURA, ALTURA);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ff9a2e";
  ctx.font = "bold 46px 'Trebuchet MS', Arial";
  ctx.fillText(titulo, LARGURA / 2, ALTURA / 2 - 60);
  ctx.fillStyle = "#f3e9ff";
  ctx.font = "20px 'Trebuchet MS', Arial";
  linhas.forEach((l, i) => ctx.fillText(l, LARGURA / 2, ALTURA / 2 + i * 32));
}

function desenhar() {
  ctx.clearRect(0, 0, LARGURA, ALTURA);
  desenharFundo();

  if (estado === ESTADO.INICIO) {
    textoCentral("CORUJA ESPACIAL", [
      "Proteja a galáxia dos asteroides!",
      "Setas/WASD movem  •  Espaço atira  •  P pausa",
      "Pressione ENTER para começar",
      `Recorde: ${recorde}`,
    ]);
    return;
  }

  desenharEntidades();
  desenharJogador();
  desenharHUD();

  if (estado === ESTADO.PAUSADO) {
    textoCentral("PAUSADO", ["Pressione P para continuar"]);
  } else if (estado === ESTADO.FIM) {
    textoCentral("GAME OVER", [
      `Pontuação: ${pontos}`,
      pontos >= recorde && pontos > 0 ? "Novo recorde!" : `Recorde: ${recorde}`,
      "Pressione ENTER para jogar de novo",
    ]);
  }
}

// ---------- Game loop ----------
let ultimoTempo = performance.now();

function loop(agora) {
  const dt = Math.min((agora - ultimoTempo) / 1000, 0.05); // em segundos, limitado
  ultimoTempo = agora;
  atualizar(dt);
  desenhar();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
