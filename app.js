const SUPABASE_URL = "https://xciklsbkpcrdsuzvahww.supabase.co";
const SUPABASE_KEY = "sb_publishable_X_OJm5yD6CG4RbUyTnFi3g_c3bcHQUV";

const supabaseClient = window.supabase.createClient(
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

      id: crypto.randomUUID(),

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

      notaEla: null

    };


    conteudos.push(novo);

    await salvar();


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


  const todos =
    document.querySelector(
      '.filtro[data-tipo="todos"]'
    );

  if (todos) {
    todos.classList.add("ativo");
  }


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

    botaoTodos.classList.add(
      "escondido"
    );

  }


  conteudos
    .filter(
      item =>
        item.status === "assistido"
    )
    .forEach(
      item =>
        assistidos.appendChild(
          criarCard(item)
        )
    );


  mostrarVazios();

}


/* =========================
   VER TODOS
========================= */

document
  .getElementById("verTodosAssistir")
  .addEventListener(
    "click",
    () => {

      quantidadeAssistir =
        conteudos.filter(
          item =>
            item.status === "assistir"
        ).length;

      renderizar();

    }
  );


/* =========================
   FAVORITOS
========================= */

function renderizarFavoritos() {

  listaFavoritos.innerHTML = "";


  const favoritos =
    conteudos
      .filter(
        item =>
          item.favorito
      )
      .sort(
        (a, b) =>
          obterNota(b) -
          obterNota(a)
      );


  if (!favoritos.length) {

    listaFavoritos.innerHTML = `
      <div class="vazio">
        Nenhum favorito ainda.
      </div>
    `;

    return;

  }


  favoritos.forEach(
    item =>
      listaFavoritos.appendChild(
        criarCard(item)
      )
  );

}


/* =========================
   CATEGORIA
========================= */

function renderizarCategoria(tipo) {

  listaCategoria.innerHTML = "";


  const wrapper =
    document.createElement("div");

  wrapper.className =
    "lista";


  conteudos
    .filter(
      item =>
        item.tipo === tipo
    )
    .forEach(
      item =>
        wrapper.appendChild(
          criarCard(item)
        )
    );


  if (!wrapper.children.length) {

    wrapper.innerHTML = `
      <div class="vazio">
        Nenhum conteúdo aqui.
      </div>
    `;

  }


  listaCategoria.appendChild(
    wrapper
  );

}


/* =========================
   CARD
========================= */

function criarCard(item) {

  const card =
    document.createElement("article");

  card.className =
    "card";


  const media =
    calcularMedia(item);


  card.innerHTML = `

    <div class="capa">

      ${
        item.capa

        ? `
          <img
            src="${item.capa}"
            alt="${escapar(item.titulo)}"
          >
        `

        : `
          <div class="sem-capa">
            Sem capa
          </div>
        `
      }


      ${
        item.favorito

        ? `
          <span class="estrela">
            ★
          </span>
        `

        : ""
      }

    </div>


    <div class="card-info">

      <h3>
        ${escapar(item.titulo)}
      </h3>


      ${
        item.tipo === "serie"

        ? `
          <p>
            T${item.temporada}
            •
            EP ${item.episodio}
          </p>
        `

        : ""
      }


      ${
        item.status === "assistido"

        ? `
          <div class="media">
            ${
              media !== null
                ? `★ ${media}`
                : "Sem notas"
            }
          </div>
        `

        : ""
      }

    </div>

  `;


  card.addEventListener(
    "click",
    () => abrirDetalhes(item)
  );


  return card;

}


/* =========================
   DETALHES
========================= */

function abrirDetalhes(item) {

  const media =
    calcularMedia(item);


  detalhesConteudo.innerHTML = `

    <div class="detalhe-capa">

      ${
        item.capa

        ? `
          <img
            src="${item.capa}"
            alt="${escapar(item.titulo)}"
          >
        `

        : `
          <div class="sem-capa">
            Sem capa
          </div>
        `
      }

    </div>


    <h2>
      ${escapar(item.titulo)}
    </h2>


    <p class="tipo">

      ${
        item.tipo === "filme"
          ? "Filme"
          : "Série"
      }

    </p>


    ${
      item.tipo === "serie"

      ? `
        <div class="progresso">

          <p>
            Temporada ${item.temporada}
            •
            Episódio ${item.episodio}
          </p>

          <div class="controles">

            <button id="diminuirEp">
              −
            </button>

            <strong>
              EP ${item.episodio}
            </strong>

            <button id="aumentarEp">
              +
            </button>

          </div>

        </div>
      `

      : ""
    }


    ${
      item.status !== "assistido"

      ? `
        <button
          id="marcarAssistido"
          class="btn-principal"
        >
          ✓ Marcar como assistido
        </button>
      `

      : `
        <div class="notas">

          <h3>
            Nossas notas
          </h3>


          <button
            id="notaVoce"
            class="nota"
          >
            Você:
            ${
              item.notaVoce ??
              "Adicionar nota"
            }
          </button>


          <button
            id="notaEla"
            class="nota"
          >
            Ela:
            ${
              item.notaEla ??
              "Adicionar nota"
            }
          </button>


          <div class="media-grande">

            ${
              media !== null
                ? `Média: ${media}`
                : "Ainda sem média"
            }

          </div>

        </div>
      `
    }


    <button
      id="toggleFavorito"
      class="btn-favorito"
    >

      ${
        item.favorito
          ? "★ Remover dos favoritos"
          : "☆ Adicionar aos favoritos"
      }

    </button>


    <button
      id="excluirConteudo"
      class="btn-excluir"
    >
      Excluir da lista
    </button>

  `;


  modalDetalhes.classList.remove(
    "escondido"
  );


  configurarDetalhes(item);

}


/* =========================
   DETALHES - AÇÕES
========================= */

function configurarDetalhes(item) {

  const favorito =
    document.getElementById(
      "toggleFavorito"
    );


  favorito.addEventListener(
    "click",
    async () => {

      item.favorito =
        !item.favorito;

      await salvar();

      abrirDetalhes(item);

      renderizarTudo();

    }
  );


  const excluir =
    document.getElementById(
      "excluirConteudo"
    );


  excluir.addEventListener(
    "click",
    async () => {

      const confirmar =
        confirm(
          `Excluir "${item.titulo}" da lista?`
        );


      if (!confirmar) return;


      const { error } =
        await supabaseClient
          .from("nossa_lista")
          .delete()
          .eq("id", item.id);


      if (error) {

        console.error(
          "Erro ao excluir:",
          error
        );

        alert(
          "Não foi possível excluir."
        );

        return;

      }


      conteudos =
        conteudos.filter(
          outro =>
            outro.id !== item.id
        );


      modalDetalhes.classList.add(
        "escondido"
      );

      renderizarTudo();

    }
  );


  const marcar =
    document.getElementById(
      "marcarAssistido"
    );


  if (marcar) {

    marcar.addEventListener(
      "click",
      async () => {

        item.status =
          "assistido";

        await salvar();

        abrirDetalhes(item);

        renderizarTudo();

      }
    );

  }


  const notaVoce =
    document.getElementById(
      "notaVoce"
    );


  if (notaVoce) {

    notaVoce.addEventListener(
      "click",
      async () => {

        const valor =
          prompt(
            "Sua nota de 0 a 10:",
            item.notaVoce ?? ""
          );


        if (
          valor === null ||
          valor === ""
        ) return;


        const numero =
          Number(valor);


        if (
          Number.isNaN(numero) ||
          numero < 0 ||
          numero > 10
        ) {

          alert(
            "Digite uma nota entre 0 e 10."
          );

          return;

        }


        item.notaVoce =
          numero;

        await salvar();

        abrirDetalhes(item);

        renderizarTudo();

      }
    );

  }


  const notaEla =
    document.getElementById(
      "notaEla"
    );


  if (notaEla) {

    notaEla.addEventListener(
      "click",
      async () => {

        const valor =
          prompt(
            "Nota dela de 0 a 10:",
            item.notaEla ?? ""
          );


        if (
          valor === null ||
          valor === ""
        ) return;


        const numero =
          Number(valor);


        if (
          Number.isNaN(numero) ||
          numero < 0 ||
          numero > 10
        ) {

          alert(
            "Digite uma nota entre 0 e 10."
          );

          return;

        }


        item.notaEla =
          numero;

        await salvar();

        abrirDetalhes(item);

        renderizarTudo();

      }
    );

  }


  const diminuir =
    document.getElementById(
      "diminuirEp"
    );


  if (diminuir) {

    diminuir.addEventListener(
      "click",
      async () => {

        if (
          item.episodio > 1
        ) {

          item.episodio--;

          await salvar();

          abrirDetalhes(item);

          renderizarTudo();

        }

      }
    );

  }


  const aumentar =
    document.getElementById(
      "aumentarEp"
    );


  if (aumentar) {

    aumentar.addEventListener(
      "click",
      async () => {

        item.episodio++;

        await salvar();

        abrirDetalhes(item);

        renderizarTudo();

      }
    );

  }

}


/* =========================
   NOTA / MÉDIA
========================= */

function calcularMedia(item) {

  if (
    item.notaVoce === null ||
    item.notaEla === null
  ) {

    return null;

  }


  return (
    (
      Number(item.notaVoce) +
      Number(item.notaEla)
    ) / 2
  ).toFixed(1);

}


function obterNota(item) {

  const media =
    calcularMedia(item);


  if (media !== null) {

    return Number(media);

  }


  if (item.notaVoce !== null) {

    return Number(item.notaVoce);

  }


  if (item.notaEla !== null) {

    return Number(item.notaEla);

  }


  return -1;

}


/* =========================
   RENDERIZAR TUDO
========================= */

function renderizarTudo() {

  if (
    paginaAtual === "principal"
  ) {

    renderizar();

  }


  if (
    paginaAtual === "favoritos"
  ) {

    renderizarFavoritos();

  }


  if (
    paginaAtual === "categoria"
  ) {

    renderizarCategoria(
      filtroAtual
    );

  }

}


/* =========================
   VAZIOS
========================= */

function mostrarVazios() {

  const secoes = [

    [
      "assistindo",
      "Nada sendo assistido."
    ],

    [
      "assistir",
      "Nenhum título na lista."
    ],

    [
      "assistidos",
      "Nenhum título assistido."
    ]

  ];


  secoes.forEach(
    ([id, texto]) => {

      const elemento =
        document.getElementById(id);


      if (
        elemento.children.length === 0
      ) {

        elemento.innerHTML = `
          <div class="vazio">
            ${texto}
          </div>
        `;

      }

    }
  );

}


/* =========================
   SALVAR NO SUPABASE
========================= */

async function salvar() {

  const dados =
    conteudos.map(item => ({

      id: item.id,
      titulo: item.titulo,
      tipo: item.tipo,
      status: item.status,
      capa: item.capa || null,
      temporada: item.temporada,
      episodio: item.episodio,
      favorito: item.favorito,
      nota_voce: item.notaVoce,
      nota_ela: item.notaEla,
      adicionado_por: "usuario"

    }));


  if (!dados.length) {
    return;
  }


  const { error } =
    await supabaseClient
      .from("nossa_lista")
      .upsert(
        dados,
        {
          onConflict: "id"
        }
      );


  if (error) {

    console.error(
      "Erro ao salvar:",
      error
    );

    alert(
      "Não foi possível salvar no banco."
    );

    return false;

  }


  return true;

}


/* =========================
   CARREGAR DO SUPABASE
========================= */

async function carregar() {

  const { data, error } =
    await supabaseClient
      .from("nossa_lista")
      .select("*");


  if (error) {

    console.error(
      "Erro ao carregar:",
      error
    );

    alert(
      "Não foi possível carregar a lista."
    );

    conteudos = [];

    renderizar();

    return;

  }


  conteudos =
    (data || []).map(item => ({

      id: item.id,

      titulo: item.titulo,

      tipo: item.tipo,

      status: item.status,

      capa: item.capa || "",

        
