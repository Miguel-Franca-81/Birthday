const musica = new Audio("parabens.mp3");
musica.loop = false;
const volumeInicial = 0.75;
musica.volume = volumeInicial;

let timerFim;
let intervaloFade;
let timerAviso;
let comemoracaoEmAndamento = false;
let finalJaExecutado = false;

const body = document.body;
const nomeElemento = document.getElementById("nome-pessoa");
const cabecalhoMensagem = document.getElementById("cabecalho-mensagem");
const botaoComemorar = document.getElementById("btn-comemorar");
const botaoPularFinal = document.getElementById("btn-pular-final");
const avisoSom = document.getElementById("aviso-som");
const chamas = document.querySelectorAll(".chama");

// Elementos do modal de nome
const modalNome = document.getElementById("modal-nome");
const inputNome = document.getElementById("input-nome");
const btnEditarNome = document.getElementById("btn-editar-nome");
const btnSalvarNome = document.getElementById("btn-salvar-nome");
const btnCancelarNome = document.getElementById("btn-cancelar-nome");

function definirNome(novoNome) {
    const limpo = novoNome ? novoNome.trim() : "";
    nomeElemento.textContent = limpo || "Aniversariante";
}

function abrirModalNome() {
    modalNome.hidden = false;
    inputNome.value = nomeElemento.textContent === "Aniversariante" ? "" : nomeElemento.textContent;
    setTimeout(() => inputNome.focus(), 50);
}

function fecharModalNome() {
    modalNome.hidden = true;
}

function mostrarAvisoVolume(duracaoMs = 4500) {
    if (!avisoSom) return;

    avisoSom.classList.add("visivel");
    clearTimeout(timerAviso);

    timerAviso = setTimeout(() => {
        avisoSom.classList.remove("visivel");
    }, duracaoMs);
}

function dispararConfetesFesta() {
    confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 }
    });

    setTimeout(() => {
        confetti({
            particleCount: 60,
            angle: 60,
            spread: 60,
            origin: { x: 0, y: 0.65 }
        });
        confetti({
            particleCount: 60,
            angle: 120,
            spread: 60,
            origin: { x: 1, y: 0.65 }
        });
    }, 300);
}

function acenderVelas() {
    chamas.forEach(chama => {
        chama.style.display = "block";
        void chama.offsetWidth;
        chama.classList.remove("apagar");
    });
}

function apagarVelas() {
    chamas.forEach(chama => {
        chama.classList.add("apagar");
    });

    setTimeout(() => {
        chamas.forEach(chama => {
            chama.style.display = "none";
        });
    }, 650);
}

// Etapa 1: Apaga as luzes, deixa só o bolo e as velas acesas e toca a música
function iniciarMomentoEscuro() {
    if (comemoracaoEmAndamento) return;

    comemoracaoEmAndamento = true;
    finalJaExecutado = false;

    clearTimeout(timerFim);
    clearInterval(intervaloFade);

    // Garante velas acesas e mensagem oculta antes de escurecer
    acenderVelas();
    cabecalhoMensagem.classList.add("mensagem-oculta");
    body.classList.remove("luzes-acesas");
    body.classList.add("modo-escuro");

    botaoPularFinal.hidden = false;
    mostrarAvisoVolume(5000);

    musica.volume = volumeInicial;
    musica.currentTime = 0;

    musica.play().catch((erro) => {
        console.log("Não foi possível reproduzir a música:", erro);
    });

    // Inicia fade-out suave nos últimos 5s antes do tempo limite (59s)
    const tempoTotalMs = 59000;
    const duracaoFadeMs = 5000;

    timerFim = setTimeout(() => {
        iniciarFadeOut(duracaoFadeMs);
    }, tempoTotalMs - duracaoFadeMs);
}

function iniciarFadeOut(duracaoFadeMs = 5000) {
    clearInterval(intervaloFade);

    const passoMs = 100;
    const totalPassos = duracaoFadeMs / passoMs;
    const reducaoPorPasso = musica.volume / totalPassos;

    intervaloFade = setInterval(() => {
        const proximoVolume = musica.volume - reducaoPorPasso;

        if (proximoVolume <= 0.01) {
            musica.volume = 0;
            musica.pause();
            musica.currentTime = 0;
            musica.volume = volumeInicial;
            clearInterval(intervaloFade);
            encerrarMusicaEAcenderLuzes();
        } else {
            musica.volume = proximoVolume;
        }
    }, passoMs);
}

// Etapa 2: Quando a música acaba, apaga as velas, acende as luzes e revela a mensagem!
function encerrarMusicaEAcenderLuzes() {
    if (finalJaExecutado) return;
    finalJaExecutado = true;
    comemoracaoEmAndamento = false;

    clearTimeout(timerFim);
    clearInterval(intervaloFade);

    if (!musica.paused) {
        musica.pause();
        musica.currentTime = 0;
    }
    musica.volume = volumeInicial;

    botaoPularFinal.hidden = true;
    avisoSom.classList.remove("visivel");

    // 1. Primeiro assopra/apaga as velas no escuro
    apagarVelas();

    // 2. Logo após as velas apagarem, acende as luzes, revela a mensagem e solta confetes!
    setTimeout(() => {
        body.classList.remove("modo-escuro");
        body.classList.add("luzes-acesas");
        cabecalhoMensagem.classList.remove("mensagem-oculta");
        botaoComemorar.textContent = "Acender as velas e comemorar de novo! 🎂✨";
        dispararConfetesFesta();
    }, 650);
}

// Caso o arquivo parabens.mp3 termine naturalmente antes dos 59s, também dispara o final!
musica.addEventListener("ended", () => {
    encerrarMusicaEAcenderLuzes();
});

// Eventos do modal de nome
btnEditarNome.addEventListener("click", abrirModalNome);

btnSalvarNome.addEventListener("click", () => {
    definirNome(inputNome.value);
    fecharModalNome();
});

btnCancelarNome.addEventListener("click", fecharModalNome);

inputNome.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
        definirNome(inputNome.value);
        fecharModalNome();
    } else if (evento.key === "Escape") {
        fecharModalNome();
    }
});

// Botão principal inicia a experiência no escuro
botaoComemorar.addEventListener("click", () => {
    iniciarMomentoEscuro();
});

// Botão opcional caso a pessoa queira assoprar as velas antes da música terminar
botaoPularFinal.addEventListener("click", () => {
    encerrarMusicaEAcenderLuzes();
});

// Abre o modal ao carregar para personalizar o nome
abrirModalNome();
