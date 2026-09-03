/* =========================================================
   CONFIGURAÇÕES & API
========================================================= */
const API_KEY = "9b4451ef2c838bdba2f6913d569177c7";
const API_BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t3/p";

/* =========================================================
   ESTADO DA APLICAÇÃO
========================================================= */
let conteudos = [];
let filtroAtual = "todos";
let paginaAtual = "principal";
let quantidadeAssistir = 5;

/* =========================================================
   ELEMENTOS DO DOM
========================================================= */
const modalAdicionar = document.getElementById("modalAdicionar");
const modalDetalhes = document.getElementById("modalDetalhes");

const paginaPrincipal = document.getElementById("paginaPrincipal");
const paginaFavoritos = document.getElementById("paginaFavoritos");
const paginaCategoria = document.getElementById("paginaCategoria");

const listaFavoritos = document.getElementById("listaFavoritos");
const listaCategoria = document.getElementById("listaCategoria");
const tituloCategoria = document.getElementById("tituloCategoria");

const formAdicionar = document.getElementById("formAdicionar");
const inputTitulo = document.getElementById("titulo");
const selectTipo = document.getElementById("tipo");
const selectStatus = document.getElementById("status");
const dadosSerie = document.getElementById("dadosSerie");

const previewCapa = document.getElementById("previewCapa");
const nomeCapa = document.getElementById("nomeCapa");
const detalhesConteudo = document.getElementById("detalhesConteudo");

/* =========================================================
   BUSCA E INTEGRAÇÃO TMDB
========================================================= */

// Função para buscar filmes/séries na API do TMDb
async function buscarMidia(termo) {
  const conteiner = document.getElementById("resultadosBusca");
  if (!conteiner) return;

  if (!termo.trim()) {
    conteiner.innerHTML = "";
    return;
  }

  const url = `${API_BASE_URL}/search/multi?api_key=${API_KEY}&query=${encodeURIComponent(termo)}&language=pt-BR`;

  try {
    const resposta = await fetch(url);
    const dados = await resposta.json();

    const resultados = (dados.results || [])
      .filter(item => item.media_type === "movie" || item.media_type === "tv")
      .slice(0, 4);

    exibirSugestoes(resultados);
  } catch (erro) {
    console.error("Erro ao consultar a API do TMDb:", erro);
  }
}

// Renderiza a lista de opções retornadas da busca
function exibirSugestoes(itens) {
  let conteiner = document.getElementById("resultadosBusca");

  if (!conteiner) {
    conteiner = document.createElement("div");
    conteiner.id = "resultadosBusca";
    conteiner.className = "lista-sugestoes";
    inputTitulo.parentNode.appendChild(conteiner);
  }

  conteiner.innerHTML = "";

  if (itens.length === 0) {
    conteiner.innerHTML = `<p class="vazio">Nenhum resultado encontrado.</p>`;
    return;
  }

  itens.forEach(item => {
    const titulo = item.title || item.name;
    const data = item.release_date || item.first_air_date || "";
    const ano = data ? `(${data.split("-")[0]})` : "";
    const tipoTexto = item.media_type === "movie" ? "Filme" : "Série";
    const capaUrl = item.poster_path 
      ? `${IMAGE_BASE_URL}/w92${item.poster_path}` 
      : "";

    const divOpcao = document.createElement("div");
    divOpcao.className = "opcao-sugestao";
    divOpcao.innerHTML = `
      ${capaUrl ? `<img src="${capaUrl}" alt="${escapar(titulo)}" width="35">` : ""}
      <div>
        <strong>${escapar(titulo)}</strong> ${ano}
        <small style="display:block; color: #777;">${tipoTexto}</small>
      </div>
    `;

    divOpcao.addEventListener("click", () => {
      preencherFormulario({
        titulo: titulo,
        capa: item.poster_path ? `${IMAGE_BASE_URL}/w500${item.poster_path}` : "",
        tipo: item.media_type
      });
      conteiner.innerHTML = "";
    });

    conteiner.appendChild(divOpcao);
  });
}

// Preenche os campos do formulário ao clicar em uma sugestão
function preencherFormulario(item) {
  inputTitulo.value = item.titulo;

  if (item.capa) {
    previewCapa.src = item.capa;
    previewCapa.classList.remove("escondido");
    nomeCapa.textContent = "Capa selecionada via TMDb";
  }

  selectTipo.value = item.tipo === "tv" ? "serie" : "filme";
  
  if (item.tipo === "tv") {
    dadosSerie.classList.remove("escondido");
  } else {
    dadosSerie.classList.add("escondido");
  }
}

// Evento de digitação com debounce para buscar no TMDb
let tempoEsperaBusca;
inputTitulo.addEventListener("input", (e) => {
  clearTimeout(tempoEsperaBusca);
  tempoEsperaBusca = setTimeout(() => {
    buscarMidia(e.target.value);
  }, 400);
});

/* =========================================================
   MODAIS & NAVEGAÇÃO
========================================================= */
document.getElementById("btnAdicionar").addEventListener("click", () => {
  modalAdicionar.classList.remove("escondido");
});

document.getElementById("fecharAdicionar").addEventListener("click", fecharAdicionar);

function fecharAdicionar() {
  modalAdicionar.classList.add("escondido");
  const conteinerBusca = document.getElementById("resultadosBusca");
  if (conteinerBusca) conteinerBusca.innerHTML = "";
}

document.getElementById("fecharDetalhes").addEventListener("click", () => {
  modalDetalhes.classList.add("escondido");
});

/* =========================================================
   UPLOAD DE CAPA MANUAL
========================================================= */
document.getElementById("capa").addEventListener("change", (event) => {
  const arquivo = event.target.files[0];
  if (!arquivo) return;

  const leitor = new FileReader();
  leitor.onload = () => {
    previewCapa.src = leitor.result;
    previewCapa.classList.remove("escondido");
    nomeCapa.textContent = arquivo.name;
  };

  leitor.readAsDataURL(arquivo);
});

/* =========================================================
   CONTROLE DE TIPO (FILME / SÉRIE)
========================================================= */
selectTipo.addEventListener("change", () => {
  if (selectTipo.value === "serie") {
    dadosSerie.classList.remove("escondido");
  } else {
    dadosSerie.classList.add("escondido");
  }
});

/* =========================================================
   ADICIONAR NOVO CONTEÚDO
========================================================= */
formAdicionar.addEventListener("submit", (event) => {
  event.preventDefault();

  const titulo = inputTitulo.value.trim();
  const status = selectStatus.value;

  if (!titulo) {
    alert("Digite o título.");
    return;
  }

  const novo = {
    id: Date.now(),
    titulo,
    tipo: selectTipo.value,
    status,
    capa: previewCapa.src || "",
    temporada: selectTipo.value === "serie" ? Number(document.getElementById("temporada").value) : null,
    episodio: selectTipo.value === "serie" ? Number(document.getElementById("episodio").value) : null,
    favorito: false,
    notaVoce: null,
    notaEla: null
  };

  conteudos.push(novo);
  salvar();

  formAdicionar.reset();
  previewCapa.src = "";
  previewCapa.classList.add("escondido");
  nomeCapa.textContent = "Escolha uma imagem da galeria";
  dadosSerie.classList.add("escondido");

  fecharAdicionar();
  renderizar();
});

/* =========================================================
   FILTROS & PAGINAÇÃO
========================================================= */
document.querySelectorAll(".filtro").forEach((botao) => {
  botao.addEventListener("click", () => {
    document.querySelectorAll(".filtro").forEach((b) => b.classList.remove("ativo"));
    botao.classList.add("ativo");
    filtroAtual = botao.dataset.tipo;
    abrirCategoria(filtroAtual);
  });
});

document.getElementById("btnFavoritos").addEventListener("click", abrirFavoritos);
document.getElementById("voltarFavoritos").addEventListener("click", voltarPrincipal);
document.getElementById("voltarCategoria").addEventListener("click", voltarPrincipal);

function abrirFavoritos() {
  paginaAtual = "favoritos";
  paginaPrincipal.classList.add("escondido");
  paginaCategoria.classList.add("escondido");
  paginaFavoritos.classList.remove("escondido");
  renderizarFavoritos();
}

function abrirCategoria(tipo) {
  if (tipo === "todos") {
    voltarPrincipal();
    return;
  }

  paginaAtual = "categoria";
  paginaPrincipal.classList.add("escondido");
  paginaFavoritos.classList.add("escondido");
  paginaCategoria.classList.remove("escondido");

  tituloCategoria.textContent = tipo === "filme" ? "Filmes" : "Séries";
  renderizarCategoria(tipo);
}

function voltarPrincipal() {
  paginaAtual = "principal";
  paginaFavoritos.classList.add("escondido");
  paginaCategoria.classList.add("escondido");
  paginaPrincipal.classList.remove("escondido");
  filtroAtual = "todos";

  document.querySelectorAll(".filtro").forEach((b) => b.classList.remove("ativo"));
  document.querySelector('.filtro[data-tipo="todos"]').classList.add("ativo");

  renderizar();
}

/* =========================================================
   RENDERIZAÇÃO DE TELAS
========================================================= */
function renderizar() {
  const assistindo = document.getElementById("assistindo");
  const assistir = document.getElementById("assistir");
  const assistidos = document.getElementById("assistidos");

  assistindo.innerHTML = "";
  assistir.innerHTML = "";
  assistidos.innerHTML = "";

  conteudos
    .filter(item => item.status === "assistindo")
    .forEach(item => assistindo.appendChild(criarCard(item)));

  const listaAssistir = conteudos.filter(item => item.status === "assistir");
  listaAssistir
    .slice(0, quantidadeAssistir)
    .forEach(item => assistir.appendChild(criarCard(item)));

  const botaoTodos = document.getElementById("verTodosAssistir");
  if (listaAssistir.length > quantidadeAssistir) {
    botaoTodos.classList.remove("escondido");
  } else {
    botaoTodos.classList.add("escondido");
  }

  conteudos
    .filter(item => item.status === "assistido")
    .forEach(item => assistidos.appendChild(criarCard(item)));

  mostrarVazios();
}

document.getElementById("verTodosAssistir").addEventListener("click", () => {
  quantidadeAssistir = conteudos.filter(item => item.status === "assistir").length;
  renderizar();
});

function renderizarFavoritos() {
  listaFavoritos.innerHTML = "";

  const favoritos = conteudos
    .filter(item => item.favorito)
    .sort((a, b) => obterNota(b) - obterNota(a));

  if (!favoritos.length) {
    listaFavoritos.innerHTML = `<div class="vazio">Nenhum favorito ainda.</div>`;
    return;
  }

  favoritos.forEach(item => listaFavoritos.appendChild(criarCard(item)));
}

function renderizarCategoria(tipo) {
  listaCategoria.innerHTML = "";
  const wrapper = document.createElement("div");
  wrapper.className = "lista";

  conteudos
    .filter(item => item.tipo === tipo)
    .forEach(item => wrapper.appendChild(criarCard(item)));

  if (!wrapper.children.length) {
    wrapper.innerHTML = `<div class="vazio">Nenhum conteúdo aqui.</div>`;
  }

  listaCategoria.appendChild(wrapper);
}

/* =========================================================
   CRIAÇÃO DE COMPONENTES (CARD)
========================================================= */
function criarCard(item) {
  const card = document.createElement("article");
  card.className = "card";
  const media = calcularMedia(item);

  card.innerHTML = `
    <div class="capa">
      ${item.capa ? `<img src="${item.capa}" alt="${escapar(item.titulo)}">` : `<div class="sem-capa">Sem capa</div>`}
      ${item.favorito ? `<span class="estrela">★</span>` : ""}
    </div>
    <div class="card-info">
      <h3>${escapar(item.titulo)}</h3>
      ${item.tipo === "serie" ? `<p>T${item.temporada} • EP ${item.episodio}</p>` : ""}
      ${item.status === "assistido" ? `<div class="media">${media !== null ? `★ ${media}` : "Sem notas"}</div>` : ""}
    </div>
  `;

  card.addEventListener("click", () => abrirDetalhes(item));
  return card;
}

/* =========================================================
   MODAL DETALHES & AÇÕES
========================================================= */
function abrirDetalhes(item) {
  const media = calcularMedia(item);

  detalhesConteudo.innerHTML = `
    <div class="detalhe-capa">
      ${item.capa ? `<img src="${item.capa}" alt="${escapar(item.titulo)}">` : `<div class="sem-capa">Sem capa</div>`}
    </div>

    <h2>${escapar(item.titulo)}</h2>
    <p class="tipo">${item.tipo === "filme" ? "Filme" : "Série"}</p>

    ${item.tipo === "serie" ? `
      <div class="progresso">
        <p>Temporada ${item.temporada} • Episódio ${item.episodio}</p>
        <div class="controles">
          <button id="diminuirEp">−</button>
          <strong>EP ${item.episodio}</strong>
          <button id="aumentarEp">+</button>
        </div>
      </div>
    ` : ""}

    ${item.status !== "assistido" ? `
      <button id="marcarAssistido" class="btn-principal">✓ Marcar como assistido</button>
    ` : `
      <div class="notas">
        <h3>Nossas notas</h3>
        <button id="notaVoce" class="nota">Eu: ${item.notaVoce ?? "Adicionar nota"}</button>
        <button id="notaEla" class="nota">Ela: ${item.notaEla ?? "Adicionar nota"}</button>
        <div class="media-grande">${media !== null ? `Média: ${media}` : "Ainda sem média"}</div>
      </div>
    `}

    <button id="toggleFavorito" class="btn-favorito">
      ${item.favorito ? "★ Remover dos favoritos" : "☆ Adicionar aos favoritos"}
    </button>

    <button id="excluirConteudo" class="btn-excluir">Excluir da lista</button>
  `;

  modalDetalhes.classList.remove("escondido");
  configurarDetalhes(item);
}

function configurarDetalhes(item) {
  document.getElementById("toggleFavorito").addEventListener("click", () => {
    item.favorito = !item.favorito;
    salvar();
    abrirDetalhes(item);
    renderizarTudo();
  });

  document.getElementById("excluirConteudo").addEventListener("click", () => {
    if (!confirm(`Excluir "${item.titulo}" da lista?`)) return;
    conteudos = conteudos.filter(outro => outro.id !== item.id);
    salvar();
    modalDetalhes.classList.add("escondido");
    renderizarTudo();
  });

  const marcar = document.getElementById("marcarAssistido");
  if (marcar) {
    marcar.addEventListener("click", () => {
      item.status = "assistido";
      salvar();
      abrirDetalhes(item);
      renderizarTudo();
    });
  }

  const notaVoce = document.getElementById("notaVoce");
  if (notaVoce) {
    notaVoce.addEventListener("click", () => {
      const valor = prompt("Sua nota de 0 a 10:", item.notaVoce ?? "");
      if (valor === null || valor === "") return;
      const numero = Number(valor);
      if (Number.isNaN(numero) || numero < 0 || numero > 10) {
        alert("Digite uma nota de 0 a 10.");
        return;
      }
      item.notaVoce = numero;
      salvar();
      abrirDetalhes(item);
      renderizarTudo();
    });
  }

  const notaEla = document.getElementById("notaEla");
  if (notaEla) {
    notaEla.addEventListener("click", () => {
      const valor = prompt("Nota dela de 0 a 10:", item.notaEla ?? "");
      if (valor === null || valor === "") return;
      const numero = Number(valor);
      if (Number.isNaN(numero) || numero < 0 || numero > 10) {
        alert("Digite uma nota de 0 a 10.");
        return;
      }
      item.notaEla = numero;
      salvar();
      abrirDetalhes(item);
      renderizarTudo();
    });
  }

  const diminuir = document.getElementById("diminuirEp");
  if (diminuir) {
    diminuir.addEventListener("click", () => {
      if (item.episodio > 1) {
        item.episodio--;
        salvar();
        abrirDetalhes(item);
        renderizarTudo();
      }
    });
  }

  const aumentar = document.getElementById("aumentarEp");
  if (aumentar) {
    aumentar.addEventListener("click", () => {
      item.episodio++;
      salvar();
      abrirDetalhes(item);
      renderizarTudo();
    });
  }
}

/* =========================================================
   UTILITÁRIOS & CÁLCULOS
========================================================= */
function calcularMedia(item) {
  if (item.notaVoce === null || item.notaEla === null) return null;
  return ((Number(item.notaVoce) + Number(item.notaEla)) / 2).toFixed(1);
}

function obterNota(item) {
  const media = calcularMedia(item);
  if (media !== null) return Number(media);
  if (item.notaVoce !== null) return Number(item.notaVoce);
  if (item.notaEla !== null) return Number(item.notaEla);
  return -1;
}

function renderizarTudo() {
  if (paginaAtual === "principal") renderizar();
  if (paginaAtual === "favoritos") renderizarFavoritos();
  if (paginaAtual === "categoria") renderizarCategoria(filtroAtual);
}

function mostrarVazios() {
  const secoes = [
    ["assistindo", "Nada sendo assistido."],
    ["assistir", "Nenhum título na lista."],
    ["assistidos", "Nenhum título assistido."]
  ];

  secoes.forEach(([id, texto]) => {
    const elemento = document.getElementById(id);
    if (elemento && elemento.children.length === 0) {
      elemento.innerHTML = `<div class="vazio">${texto}</div>`;
    }
  });
}

function escapar(texto) {
  return String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/* =========================================================
   PERSISTÊNCIA (LOCALSTORAGE)
========================================================= */
function salvar() {
  localStorage.setItem("nossaLista", JSON.stringify(conteudos));
}

function carregar() {
  const dados = localStorage.getItem("nossaLista");
  if (!dados) return;
  try {
    conteudos = JSON.parse(dados);
  } catch {
    conteudos = [];
  }
}

/* =========================================================
   INICIALIZAÇÃO
========================================================= */
carregar();
renderizar();
    
