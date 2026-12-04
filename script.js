
const musica = new Audio("parabens.mp3");
const volumeInicial = 0.7;
musica.volume = volumeInicial;

let timerFim;
let intervaloFade;

function iniciarFadeOut(duracaoFadeMs = 2000) {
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
      musica.volume = volumeInicial; // deixa pronto para o próximo clique
      clearInterval(intervaloFade);
    } else {
      musica.volume = proximoVolume;
    }
  }, passoMs);
}
const avisoSom = document.getElementById("aviso-som");
let timerAviso;

function mostrarAvisoVolume(duracaoMs = 4000) {
  if (!avisoSom) return;

  avisoSom.classList.add("visivel");
  clearTimeout(timerAviso);

  timerAviso = setTimeout(() => {
    avisoSom.classList.remove("visivel");
  }, duracaoMs);
}
            
function obterNome() {
    let nome = prompt("Digite o nome da pessoa que está fazendo aniversário:");
    if (nome && nome.trim() ) {
        document.getElementById("nome-pessoa").textContent = nome;
    } else {
        document.getElementById("nome-pessoa").textContent = "Aniversariante";
    }
    
}

function comemorar() {
    const botao = document.getElementById("btn-comemorar");
    botao.addEventListener("click", () => {
  clearTimeout(timerFim);
  clearInterval(intervaloFade);

  musica.volume = volumeInicial;
  musica.currentTime = 0;
  musica.play().catch((erro) => {
    console.log("Não foi possível reproduzir a música:", erro);
  });

  // Ex.: 15s no total, começando a baixar o volume aos 13s (2s de fade-out)
  const tempoTotalMs = 59000;
  const duracaoFadeMs = 6000;

  timerFim = setTimeout(() => {
    iniciarFadeOut(duracaoFadeMs);
  }, tempoTotalMs - duracaoFadeMs);

        mostrarAvisoVolume(); // Mostra o aviso de volume quando o botão é clicado
        // Adiciona a classe 'apagar' à chama para iniciar a animação de apagar
        const chamas = document.querySelectorAll(".chama");
        chamas.forEach(chama => {
            chama.classList.add("apagar");
        });

        // Após 1 segundo, remove as chamas e inicia a animação de confetes
        setTimeout(() => {
            chamas.forEach(chama => {
                chama.style.display = "none";
            });
            confetti();
        }, 1000);
    });
    
}
obterNome();
comemorar();