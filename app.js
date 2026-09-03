/* =========================================================
   CONTROLE DO FLUXO DO MODAL
========================================================= */
const etapaBusca = document.getElementById("etapaBusca");
const formAdicionar = document.getElementById("formAdicionar");
const inputBusca = document.getElementById("inputBusca");

// Abrir modo manual
document.getElementById("btnManual").addEventListener("click", () => {
  etapaBusca.classList.add("escondido");
  formAdicionar.classList.remove("escondido");
});

// Voltar para a pesquisa
document.getElementById("btnVoltarBusca").addEventListener("click", () => {
  formAdicionar.classList.add("escondido");
  etapaBusca.classList.remove("escondido");
});

// Clique no botão de Pesquisar
document.getElementById("btnPesquisar").addEventListener("click", () => {
  buscarMidia(inputBusca.value);
});

// Permitir buscar ao dar 'Enter' no input
inputBusca.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    buscarMidia(inputBusca.value);
  }
});

/* =========================================================
   RENDERIZAR RESULTADOS COM BOTÃO (+)
========================================================= */
function exibirSugestoes(itens) {
  const conteiner = document.getElementById("resultadosBusca");
  conteiner.innerHTML = "";

  if (itens.length === 0) {
    conteiner.innerHTML = `<p class="vazio">Nenhum título encontrado.</p>`;
    return;
  }

  itens.forEach((item) => {
    const titulo = item.title || item.name;
    const data = item.release_date || item.first_air_date || "";
    const ano = data ? `(${data.split("-")[0]})` : "";
    const tipoTexto = item.media_type === "movie" ? "Filme" : "Série";
    const capaUrl = item.poster_path
      ? `${IMAGE_BASE_URL}/w185${item.poster_path}`
      : "";

    const cardResultado = document.createElement("div");
    cardResultado.className = "item-busca-resultado";
    cardResultado.innerHTML = `
      <div class="info-busca">
        ${capaUrl ? `<img src="${capaUrl}" alt="${escapar(titulo)}">` : `<div class="sem-capa-min">Sem capa</div>`}
        <div>
          <strong>${escapar(titulo)}</strong>
          <span>${ano} • ${tipoTexto}</span>
        </div>
      </div>
      <button type="button" class="btn-adicionar-item" title="Adicionar">+</button>
    `;

    // Ação ao clicar no botão (+)
    cardResultado.querySelector(".btn-adicionar-item").addEventListener("click", () => {
      preencherESelecionar({
        titulo: titulo,
        capa: item.poster_path ? `${IMAGE_BASE_URL}/w500${item.poster_path}` : "",
        tipo: item.media_type
      });
    });

    conteiner.appendChild(cardResultado);
  });
}

function preencherESelecionar(item) {
  // Preenche os dados
  preencherFormulario(item);
  
  // Alterna a tela do modal para a confirmação/salvamento
  etapaBusca.classList.add("escondido");
  formAdicionar.classList.remove("escondido");
}
