
const data = new Date();

document.getElementById("mes-atual").textContent =
    data.toLocaleDateString("pt-BR", {
        month: "long",
        year: "numeric"
    });

const modalLancamento = document.getElementById("modal-lancamento");
const novoLancamentoBtn = document.querySelector("#novo-lancamento");

const addLancamento = document.getElementById("adicionar-lancamento");
const inputCategoria = document.getElementById("tipo-categoria");
const inputDataMov = document.getElementById("tipo-movimentacao");
const inputValor = document.getElementById("tipo-valor");
const inputDescricao = document.getElementById("tipo-descricao");
const formularioLancamento = document.getElementById("formulario-lancamento");
const containerLancamentos = document.querySelector(".lancamentos");

const lancamentos = JSON.parse(localStorage.getItem("lancamentos")) || [];
let lixeira = JSON.parse(localStorage.getItem("lixeira")) || [];

let indiceEditar = null;

const paginas = document.querySelectorAll("nav a")
const secoes = document.querySelectorAll("section");
const esvaziar = document.getElementById("esvaziar-lixeira");

let lixo = false;
let selecionados = []

esvaziar.addEventListener("click", function () {
    lixo = true;
    mostrarLixeira();

});


function limparLixeiraExpirada() {
    const trintaDias = 30 * 24 * 60 * 60 * 1000;
    const agora = Date.now();

    lixeira = lixeira.filter(function (item) {
        const dataExclusao = new Date(item.dataExclusao).getTime();
        const diferenca = agora - dataExclusao;

        return Number.isFinite(dataExclusao) &&
            diferenca >= 0 &&
            diferenca < trintaDias;
    });

    localStorage.setItem("lixeira", JSON.stringify(lixeira));
}


limparLixeiraExpirada();

function mostrarLixeira() {
    const conteinerLixeira = document.getElementById("lista-lixeira");

    conteinerLixeira.innerHTML = "";

    if (lixeira.length === 0) {
        conteinerLixeira.innerHTML = "<p>A lixeira está vazia.</p>";
        return;
    }

    lixeira.forEach(function (lancamento, index) {
        const sms = document.createElement("p");

        sms.textContent = lancamento.descricao;
        conteinerLixeira.appendChild(sms);

        const restauracao = document.createElement("button");
        restauracao.textContent = "restaurar";
        restauracao.classList.add("restaurar-btn");

        conteinerLixeira.appendChild(restauracao);

        restauracao.addEventListener("click", function () {

            lancamentos.push(lancamento);
            lixeira.splice(index, 1);

            localStorage.setItem("lancamentos", JSON.stringify(lancamentos));
            localStorage.setItem("lixeira", JSON.stringify(lixeira));

            mostrarLancamentos();
            mostrarLixeira();

        });

        const exclusao = document.createElement("button");
        exclusao.textContent = "excluir permanentemente";
        exclusao.classList.add("excluir-btn");

        conteinerLixeira.appendChild(exclusao);

        exclusao.addEventListener("click", function () {

            lixeira.splice(index, 1);

            localStorage.setItem("lixeira", JSON.stringify(lixeira));

            mostrarLixeira();

        });

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = index;

        conteinerLixeira.appendChild(checkbox);

        checkbox.hidden = !lixo;

        checkbox.addEventListener("change", function () {

            if (checkbox.checked) {
                selecionados.push(index)

            } else {
                let clicados = selecionados.indexOf(index);
                
                if (clicados !== -1) {
                selecionados.splice (clicados, 1);
                };
            }



        });

    });
}

mostrarLixeira()

function selecionarTodos() {

            lixeira.forEach(function(lancamentos, index){
            selecionados.push(index);

        });

}

paginas.forEach(function (pagina) {

    pagina.addEventListener("click", function (event) {
        event.preventDefault();

        const destino = pagina.getAttribute("href")

        secoes.forEach(function (secao) {
            secao.hidden = true;

        });

        const guardar = document.querySelector(destino);
        guardar.hidden = false;

    });

});


novoLancamentoBtn.addEventListener("click", function () {
    indiceEditar = null;
    formularioLancamento.reset();
    modalLancamento.showModal();
});


document.getElementById("fechar-modal").addEventListener("click", function () {
    modalLancamento.close();
});


formularioLancamento.addEventListener("submit", function (event) {
    event.preventDefault();

    addLancamento.disabled = true;

    const textoDescricao = inputDescricao.value;
    const valor = inputValor.value;
    const dataMovimentacao = inputDataMov.value;
    const categoria = inputCategoria.value;

    const tipo = document.querySelector(
        'input[name="tipo"]:checked'
    ).value;

    const novoLancamento = {
        descricao: textoDescricao,
        valor: parseFloat(valor),
        data: dataMovimentacao,
        categoria: categoria,
        tipo: tipo
    };

    if (indiceEditar === null) {
        lancamentos.push(novoLancamento);
    } else {
        lancamentos[indiceEditar] = novoLancamento;
    }

    localStorage.setItem("lancamentos", JSON.stringify(lancamentos));

    indiceEditar = null;

    formularioLancamento.reset();
    modalLancamento.close();
    addLancamento.disabled = false;

    mostrarLancamentos();
});

function mostrarLancamentos() {
    containerLancamentos.innerHTML = "";

    if (lancamentos.length === 0) {
        const mensagem = document.createElement("p");
        mensagem.classList.add("nenhum-lancamento");
        mensagem.textContent = "Nenhum lançamento registrado.";
        containerLancamentos.appendChild(mensagem);
    }

    lancamentos.forEach(function (lancamento, index) {
        const div = document.createElement("div");
        div.classList.add("lancamento");

        const icone = document.createElement("div");
        icone.textContent = lancamento.tipo === "receita" ? "↓" : "↑";
        icone.classList.add("icone-lancamento");
        div.appendChild(icone);

        const detalhes = document.createElement("div");
        detalhes.classList.add("detalhes-lancamento");
        div.appendChild(detalhes);

        const meta = document.createElement("div");
        meta.classList.add("meta-lancamento");

        div.classList.add(lancamento.tipo);
        containerLancamentos.appendChild(div);

        const paragraph = document.createElement("p");
        paragraph.textContent = lancamento.descricao;
        detalhes.appendChild(paragraph);
        detalhes.appendChild(meta);

        const paragraphValor = document.createElement("p");
        const sinal = lancamento.tipo === "despesa" ? "-" : "+";

        paragraphValor.textContent =
            sinal +
            new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL"
            }).format(lancamento.valor);

        paragraphValor.classList.add("valor-lancamento", lancamento.tipo);
        div.appendChild(paragraphValor);

        const paragraphData = document.createElement("p");
        paragraphData.classList.add("data-lancamento");

        paragraphData.textContent = new Date(
            lancamento.data + "T12:00:00"
        ).toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });

        meta.appendChild(paragraphData);

        const paragraphCategoria = document.createElement("p");
        paragraphCategoria.classList.add("categoria-lancamento");
        paragraphCategoria.textContent = lancamento.categoria;
        meta.appendChild(paragraphCategoria);

        const editarEexcluirBtns = document.createElement("div");
        editarEexcluirBtns.classList.add("editar-excluir-btns");

        const editarBtn = document.createElement("button");
        editarBtn.textContent = "Editar";
        editarBtn.classList.add("editar-btn");

        const excluirBtn = document.createElement("button");
        excluirBtn.textContent = "Excluir";
        excluirBtn.classList.add("excluir-btn");

        editarEexcluirBtns.appendChild(editarBtn);
        editarEexcluirBtns.appendChild(excluirBtn);
        div.appendChild(editarEexcluirBtns);

        editarBtn.addEventListener("click", function () {
            const lancamentoSelecionado = lancamentos[index];

            indiceEditar = index;

            inputDescricao.value = lancamentoSelecionado.descricao;
            inputCategoria.value = lancamentoSelecionado.categoria;
            inputValor.value = lancamentoSelecionado.valor;
            inputDataMov.value = lancamentoSelecionado.data;

            const radio = document.querySelector(
                `input[name="tipo"][value="${lancamentoSelecionado.tipo}"]`
            );

            if (radio) {
                radio.checked = true;
            }

            modalLancamento.showModal();
        });

        excluirBtn.addEventListener("click", function () {
            if (!confirm("Deseja mover este lançamento para a lixeira?")) {
                return;
            }

            const selecionadoLancamentos = lancamentos[index];

            const itemLixeira = {
                ...selecionadoLancamentos,
                dataExclusao: new Date().toISOString()
            };

            lixeira.push(itemLixeira);
            lancamentos.splice(index, 1);

            localStorage.setItem("lancamentos", JSON.stringify(lancamentos));
            localStorage.setItem("lixeira", JSON.stringify(lixeira));

            mostrarLancamentos();
            mostrarLixeira()
        });
    });


    let totalReceitas = 0;

    lancamentos.forEach(function (lancamento) {
        const dataLancamento = new Date(lancamento.data + "T12:00:00");

        const mesAtual = dataLancamento.getMonth() === data.getMonth();
        const anoAtual = dataLancamento.getFullYear() === data.getFullYear();

        if (lancamento.tipo === "receita" && mesAtual && anoAtual) {
            totalReceitas += lancamento.valor;
        }
    });

    document.getElementById("total-receitas").textContent =
        new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL"
        }).format(totalReceitas);


    let totalDespesas = 0;

    lancamentos.forEach(function (lancamento) {
        const dataLancamento = new Date(lancamento.data + "T12:00:00");

        const mesAtual = dataLancamento.getMonth() === data.getMonth();
        const anoAtual = dataLancamento.getFullYear() === data.getFullYear();

        if (lancamento.tipo === "despesa" && mesAtual && anoAtual) {
            totalDespesas += lancamento.valor;
        }
    });

    document.getElementById("total-despesas").textContent =
        new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL"
        }).format(totalDespesas);


    const saldo = totalReceitas - totalDespesas;

    document.getElementById("saldo-do-mes").textContent =
        new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL"
        }).format(saldo);
}

mostrarLancamentos();

