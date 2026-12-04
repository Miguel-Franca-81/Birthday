const musica = new Audio("parabens.mp3");
musica.loop = false;
const volumeInicial = 0.7;
musica.volume = volumeInicial;

let timerFim;
let intervaloFade;
let timerAviso;
let velasApagadas = false;

const nomeElemento = document.getElementById("nome-pessoa");
const botaoComemorar = document.getElementById("btn-comemorar");
const botaoMutar = document.getElementById("btn-mutar");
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

function iniciarFadeOut(duracaoFadeMs = 6000) {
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
            botaoMutar.hidden = true;
            clearInterval(intervaloFade);
        } else {
            musica.volume = proximoVolume;
        }
    }, passoMs);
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
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 }
    });

    setTimeout(() => {
        confetti({
            particleCount: 50,
            angle: 60,
            spread: 55,
            origin: { x: 0, y: 0.65 }
        });
        confetti({
            particleCount: 50,
            angle: 120,
            spread: 55,
            origin: { x: 1, y: 0.65 }
        });
    }, 300);
}

function apagarVelas() {
    chamas.forEach(chama => {
        chama.classList.add("apagar");
    });

    setTimeout(() => {
        chamas.forEach(chama => {
            chama.style.display = "none";
        });
        dispararConfetesFesta();
    }, 650);

    velasApagadas = true;
    botaoComemorar.textContent = "Reacender as velas e comemorar de novo! ✨";
}

function reacenderVelas() {
    chamas.forEach(chama => {
        chama.style.display = "block";
        // Força reflow para a transição funcionar ao remover a classe
        void chama.offsetWidth;
        chama.classList.remove("apagar");
    });

    velasApagadas = false;
    botaoComemorar.textContent = "Assoprar as velas e comemorar! 🎂";
}

function iniciarMusicaComTemporizador() {
    clearTimeout(timerFim);
    clearInterval(intervaloFade);

    musica.volume = volumeInicial;
    musica.currentTime = 0;

    musica.play()
        .then(() => {
            botaoMutar.hidden = false;
            botaoMutar.textContent = "🔊 Pausar música";
        })
        .catch((erro) => {
            console.log("Não foi possível reproduzir a música:", erro);
        });

    // Duração total de 59s com 6s de fade-out suave no final
    const tempoTotalMs = 59000;
    const duracaoFadeMs = 6000;

    timerFim = setTimeout(() => {
        iniciarFadeOut(duracaoFadeMs);
    }, tempoTotalMs - duracaoFadeMs);
}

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

// Botão principal
botaoComemorar.addEventListener("click", () => {
    mostrarAvisoVolume();

    if (!velasApagadas) {
        apagarVelas();
        iniciarMusicaComTemporizador();
    } else {
        reacenderVelas();
    }
});

// Controle de pausar/retomar música
botaoMutar.addEventListener("click", () => {
    if (musica.paused) {
        musica.play();
        botaoMutar.textContent = "🔊 Pausar música";
    } else {
        musica.pause();
        clearTimeout(timerFim);
        clearInterval(intervaloFade);
        botaoMutar.textContent = "▶️ Retomar música";
    }
});

// Abre o modal ao carregar para personalizar o nome
abrirModalNome();
