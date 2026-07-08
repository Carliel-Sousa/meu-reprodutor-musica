// 1. Elementos do HTML
const audio = document.getElementById('audio');
const btnPlay = document.getElementById('play');
const btnAnterior = document.getElementById('anterior');
const btnProximo = document.getElementById('proximo');
const progressoContainer = document.getElementById('progresso-container');
const barraProgresso = document.getElementById('barra-progresso');

const capa = document.getElementById('capa');
const tituloMusica = document.getElementById('titulo-musica');
const nomeArtista = document.getElementById('nome-artista');

// 2. Sua Lista de Músicas (Playlist)
// Dica: Coloque os arquivos de música e imagem na mesma pasta do projeto, ou use links da internet.
const playlist = [
    {
        titulo: 'Primeira Música',
        artista: 'Artista Um',
        audioSrc: 'musica1.mp3',
        capaSrc: 'https://via.placeholder.com/250/1db954/ffffff?text=Capa+1'
    },
    {
        titulo: 'Segunda Música',
        artista: 'Artista Dois',
        audioSrc: 'musica2.mp3',
        capaSrc: 'https://via.placeholder.com/250/3b5998/ffffff?text=Capa+2'
    },
    {
        titulo: 'Terceira Música',
        artista: 'Artista Três',
        audioSrc: 'musica3.mp3',
        capaSrc: 'https://via.placeholder.com/250/ff5722/ffffff?text=Capa+3'
    }
];

// Controle de qual música está tocando (começa na primeira, que é o índice 0)
let indiceMusica = 0;
let estaTocando = false;

// 3. Função para carregar as informações da música na tela
function carregarMusica(musica) {
    tituloMusica.innerText = musica.titulo;
    nomeArtista.innerText = musica.artista;
    audio.src = musica.audioSrc;
    capa.src = musica.capaSrc;
}

// Inicializa o player com a primeira música da lista
carregarMusica(playlist[indiceMusica]);

// 4. Funções de Controle de Play/Pause
function tocarMusica() {
    estaTocando = true;
    btnPlay.innerText = '⏸';
    audio.play();
}

function pausarMusica() {
    estaTocando = false;
    btnPlay.innerText = '▶';
    audio.pause();
}

// 5. Funções de Avançar e Voltar
function musicaAnterior() {
    indiceMusica--;
    
    // Se estiver na primeira música e voltar, vai para a última da lista
    if (indiceMusica < 0) {
        indiceMusica = playlist.length - 1;
    }
    
    carregarMusica(playlist[indiceMusica]);
    
    // Se já estava tocando, continua tocando a nova música automaticamente
    if (estaTocando) tocarMusica();
}

function proximaMusica() {
    indiceMusica++;
    
    // Se chegar ao fim da lista, volta para a primeira música
    if (indiceMusica > playlist.length - 1) {
        indiceMusica = 0;
    }
    
    carregarMusica(playlist[indiceMusica]);
    if (estaTocando) tocarMusica();
}

// 6. Eventos dos Botões
btnPlay.addEventListener('click', () => {
    if (estaTocando) {
        pausarMusica();
    } else {
        tocarMusica();
    }
});

btnAnterior.addEventListener('click', musicaAnterior);
btnProximo.addEventListener('click', proximaMusica);

// Passa para a próxima música automaticamente quando a atual terminar
audio.addEventListener('ended', proximaMusica);

// 7. Barra de Progresso e Clique
audio.addEventListener('timeupdate', (e) => {
    const { duration, currentTime } = e.srcElement;
    if (duration) {
        const porcentagemProgresso = (currentTime / duration) * 100;
        barraProgresso.style.width = `${porcentagemProgresso}%`;
    }
});

progressoContainer.addEventListener('click', (e) => {
    const larguraTotal = progressoContainer.clientWidth;
    const cliqueX = e.offsetX;
    const duracaoTotal = audio.duration;

    if (duracaoTotal) {
        audio.currentTime = (cliqueX / larguraTotal) * duracaoTotal;
    }
});

// Elementos do HTML para o upload
const btnAdiciona = document.getElementById('adiciona');
const inputArquivo = document.getElementById('input-arquivo');

// 1. Quando clicar no botão "+", simula um clique no input escondido
btnAdiciona.addEventListener('click', () => {
    inputArquivo.click();
});

// 2. Quando o usuário selecionar uma música do computador
inputArquivo.addEventListener('change', (evento) => {
    const arquivo = evento.target.files[0];

    if (arquivo) {
        const urlDoArquivo = URL.createObjectURL(arquivo);
        const nomeSemExtensao = arquivo.name.replace(/\.[^/.]+$/, "");

        // Capa padrão cinza gerada via código (SVG embutido) para nunca dar erro de internet/404
        const capaPadrao = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='250' height='250' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23444'/><text x='50%' y='55%' font-family='sans-serif' font-size='8' fill='%23aaa' text-anchor='middle'>Sem Capa</text></svg>";

        jsmediatags.read(arquivo, {
            onSuccess: function(tag) {
                let capaFinal = capaPadrao;
                
                // Correção crucial: Verifica se 'picture' E 'picture.data' realmente existem antes de ler o .length
                const imagem = tag.tags.picture;
                if (imagem && imagem.data && imagem.data.length > 0) {
                    try {
                        const { data, format } = imagem;
                        let base64String = "";
                        for (let i = 0; i < data.length; i++) {
                            base64String += String.fromCharCode(data[i]);
                        }
                        capaFinal = `data:${format};base64,${window.btoa(base64String)}`;
                    } catch (erroImg) {
                        console.warn("Não foi possível processar a imagem binária desta música, usando padrão.", erroImg);
                        capaFinal = capaPadrao;
                    }
                }

                // Cria o objeto da música de forma segura
                const novaMusica = {
                    titulo: tag.tags.title || nomeSemExtensao,
                    artista: tag.tags.artist || 'Artista Desconhecido',
                    audioSrc: urlDoArquivo,
                    capaSrc: capaFinal
                };

                playlist.push(novaMusica);
                indiceMusica = playlist.length - 1;
                carregarMusica(playlist[indiceMusica]);
                tocarMusica();
            },
            onError: function(error) {
                console.log('Erro ao ler metadados, usando o padrão básico:', error);
                
                const novaMusicaPadrao = {
                    titulo: nomeSemExtensao,
                    artista: 'Arquivo Local',
                    audioSrc: urlDoArquivo,
                    capaSrc: capaPadrao
                };
                
                playlist.push(novaMusicaPadrao);
                indiceMusica = playlist.length - 1;
                carregarMusica(playlist[indiceMusica]);
                tocarMusica();
            }
        });
    }
});

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
        .then(() => console.log('Service Worker registrado com sucesso!'));
}