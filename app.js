const SUPABASE_URL = "https://xciklsbkpcrdsuzvahww.supabase.co";
const SUPABASE_KEY = "sb_publishable_X_OJm5yD6CG4RbUyTnFi3g_c3bcHQUV";

const supabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);


let conteudos = [];

let filtroAtual = "todos";

let paginaAtual = "principal";

let quantidadeAssistir = 5;


/* =========================
ELEMENTOS
========================= */

const modalAdicionar =
document.getElementById("modalAdicionar");

const modalDetalhes =
document.getElementById("modalDetalhes");

const paginaPrincipal =
document.getElementById("paginaPrincipal");

const paginaFavoritos =
document.getElementById("paginaFavoritos");

const paginaCategoria =
document.getElementById("paginaCategoria");

const listaFavoritos =
document.getElementById("listaFavoritos");

const listaCategoria =
document.getElementById("listaCategoria");

const tituloCategoria =
document.getElementById("tituloCategoria");

const formAdicionar =
document.getElementById("formAdicionar");

const tipo =
document.getElementById("tipo");

const dadosSerie =
document.getElementById("dadosSerie");

const previewCapa =
document.getElementById("previewCapa");

const nomeCapa =
document.getElementById("nomeCapa");

const detalhesConteudo =
document.getElementById("detalhesConteudo");


/* =========================
MODAL ADICIONAR
========================= */

document
.getElementById("btnAdicionar")
.addEventListener("click", () => {

modalAdicionar.classList.remove(
  "escondido"
);

});

document
.getElementById("fecharAdicionar")
.addEventListener("click", fecharAdicionar);

function fecharAdicionar() {

modalAdicionar.classList.add(
"escondido"
);

}


/* =========================
FECHAR DETALHES
========================= */

document
.getElementById("fecharDetalhes")
.addEventListener("click", () => {

modalDetalhes.classList.add(
  "escondido"
);

});


/* =========================
CAPA
========================= */

document
.getElementById("capa")
.addEventListener("change", (event) => {

const arquivo =
  event.target.files[0];

if (!arquivo) return;

const leitor =
  new FileReader();

leitor.onload = () => {

  previewCapa.src =
    leitor.result;

  previewCapa.classList.remove(
    "escondido"
  );

  nomeCapa.textContent =
    arquivo.name;

};

leitor.readAsDataURL(arquivo);

});


/* =========================
TIPO
========================= */

tipo.addEventListener("change", () => {

if (tipo.value === "serie") {

dadosSerie.classList.remove(
  "escondido"
);

} else {

dadosSerie.classList.add(
  "escondido"
);

}

});


/* =========================
ADICIONAR
========================= */

formAdicionar.addEventListener(
"submit",
async (event) => {

event.preventDefault();


const titulo =
  document
    .getElementById("titulo")
    .value
    .trim();


const status =
  document
    .getElementById("status")
    .value;


if (!titulo) {

  alert("Digite o título.");

  return;

}


const novo = {

  id: Date.now(),

  titulo,

  tipo: tipo.value,

  status,

  capa:
    previewCapa.src || "",

  temporada:
    tipo.value === "serie"
      ? Number(
          document
            .getElementById("temporada")
            .value
        )
      : null,

  episodio:
    tipo.value === "serie"
      ? Number(
          document
            .getElementById("episodio")
            .value
        )
      : null,

  favorito: false,

  notaVoce: null,

  notaEla: null,

  adicionado_por: "usuario"

};


const salvo =
  await salvarItem(novo);


if (!salvo) return;


conteudos.push(novo);


formAdicionar.reset();

previewCapa.src = "";

previewCapa.classList.add(
  "escondido"
);

nomeCapa.textContent =
  "Escolha uma imagem da galeria";

dadosSerie.classList.add(
  "escondido"
);

fecharAdicionar();

renderizar();

}
);


/* =========================
FILTROS
========================= */

document
.querySelectorAll(".filtro")
.forEach((botao) => {

botao.addEventListener(
  "click",
  () => {

    document
      .querySelectorAll(".filtro")
      .forEach((b) =>
        b.classList.remove("ativo")
      );


    botao.classList.add("ativo");


    filtroAtual =
      botao.dataset.tipo;


    abrirCategoria(
      filtroAtual
    );

  }

);

});


/* =========================
FAVORITOS
========================= */

document
.getElementById("btnFavoritos")
.addEventListener(
"click",
abrirFavoritos
);

function abrirFavoritos() {

paginaAtual =
"favoritos";

paginaPrincipal.classList.add(
"escondido"
);

paginaCategoria.classList.add(
"escondido"
);

paginaFavoritos.classList.remove(
"escondido"
);

renderizarFavoritos();

}


/* =========================
VOLTAR FAVORITOS
========================= */

document
.getElementById("voltarFavoritos")
.addEventListener(
"click",
voltarPrincipal
);


/* =========================
CATEGORIAS
========================= */

function abrirCategoria(tipo) {

if (tipo === "todos") {

voltarPrincipal();

return;

}

paginaAtual =
"categoria";

paginaPrincipal.classList.add(
"escondido"
);

paginaFavoritos.classList.add(
"escondido"
);

paginaCategoria.classList.remove(
"escondido"
);

tituloCategoria.textContent =
tipo === "filme"
? "Filmes"
: "Séries";

renderizarCategoria(tipo);

}


/* =========================
VOLTAR
========================= */

document
.getElementById("voltarCategoria")
.addEventListener(
"click",
voltarPrincipal
);

function voltarPrincipal() {

paginaAtual =
"principal";

paginaFavoritos.classList.add(
"escondido"
);

paginaCategoria.classList.add(
"escondido"
);

paginaPrincipal.classList.remove(
"escondido"
);

filtroAtual =
"todos";


document
.querySelectorAll(".filtro")
.forEach((b) =>
b.classList.remove("ativo")
);

document
.querySelector(
'.filtro[data-tipo="todos"]'
)
.classList.add("ativo");

renderizar();

}


/* =========================
RENDER PRINCIPAL
========================= */

function renderizar() {

const assistindo =
document.getElementById(
"assistindo"
);

const assistir =
document.getElementById(
"assistir"
);

const assistidos =
document.getElementById(
"assistidos"
);

assistindo.innerHTML = "";

assistir.innerHTML = "";

assistidos.innerHTML = "";

conteudos
.filter(
item =>
item.status === "assistindo"
)
.forEach(
item =>
assistindo.appendChild(
criarCard(item)
)
);

const listaAssistir =
conteudos.filter(
item =>
item.status === "assistir"
);

listaAssistir
.slice(0, quantidadeAssistir)
.forEach(
item =>
assistir.appendChild(
criarCard(item)
)
);

const botaoTodos =
document.getElementById(
"verTodosAssistir"
);

if (
listaAssistir.length >
quantidadeAssistir
) {

botaoTodos.classList.remove(
  "escondido"
);

} else {

botaoTodos
