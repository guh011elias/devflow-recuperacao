const API_URL = 'http://localhost:3000/projetos';
const LIMITE_GLOBAL = 5000.00;

const form = document.getElementById('form-projeto');
const projetoIdInput = document.getElementById('projetoId');
const codigoInput = document.getElementById('codigo');
const tituloInput = document.getElementById('titulo');
const descricaoInput = document.getElementById('descricao');
const orcamentoInput = document.getElementById('orcamento');
const chaveInput = document.getElementById('chave_acesso');
const btnSalvar = document.getElementById('btn-salvar');
const charsRestantes = document.getElementById('chars-restantes');
const tabelaProjetos = document.getElementById('tabela-projetos');
const totalAlocadoSpan = document.getElementById('total-alocado');
const saldoDisponivelSpan = document.getElementById('saldo-disponivel');
const alertaOrcamento = document.getElementById('alerta-orcamento');
const btnTema = document.getElementById('btn-tema');

const visorPomodoro = document.getElementById('visor-pomodoro');
const btnIniciar = document.getElementById('btn-pomodoro-iniciar');
const btnPausar = document.getElementById('btn-pomodoro-pausar');
const btnReiniciar = document.getElementById('btn-pomodoro-reiniciar');
const contadorCiclosSpan = document.getElementById('contador-ciclos');
const btnOlho = document.getElementById('btn-olho');
const barraForca = document.getElementById('barra-forca');

let projetosGlobais = [];

document.addEventListener('DOMContentLoaded', () => {
    carregarProjetos();
});

async function carregarProjetos() {
    try {
        const resposta = await fetch(API_URL);
        projetosGlobais = await resposta.json();
        
        tabelaProjetos.innerHTML = '';
        
        let totalAlocado = 0;

        projetosGlobais.forEach(p => {
            totalAlocado += Number(p.orcamento); 

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${p.codigo}</td>
                <td>${p.titulo}</td>
                <td>${p.descricao}</td>
                <td>R$ ${Number(p.orcamento).toFixed(2)}</td>
                <td>
                    <button onclick="preencherEdicao(${p.id})">Editar</button>
                    <button onclick="excluirProjeto(${p.id})">Excluir</button>
                </td>
            `;
            tabelaProjetos.appendChild(tr);
        });

        atualizarOrcamentoUI(totalAlocado);
    } catch (err) {
        console.error('Erro ao carregar projetos:', err);
    }
}

function atualizarOrcamentoUI(totalAlocado) {
    const saldoDisponivel = LIMITE_GLOBAL - totalAlocado;
    totalAlocadoSpan.textContent = `R$ ${totalAlocado}`;
    saldoDisponivelSpan.textContent = `R$ ${saldoDisponivel}`;

    if (totalAlocado >= (LIMITE_GLOBAL * 0.8)) {
        alertaOrcamento.classList.add('visivel');
    } else {
        alertaOrcamento.classList.remove('visivel');
    }
}

descricaoInput.addEventListener('input', () => {
    const tamanho = descricaoInput.value.length;
    const restantes = 140 - tamanho;
    charsRestantes.textContent = restantes;

    if (tamanho === 0 || tamanho > 140) {
        btnSalvar.disabled = true;
    } else {
        btnSalvar.disabled = false;
    }
});

btnOlho.addEventListener('mousedown', () => { chaveInput.type = 'text'; });
btnOlho.addEventListener('mouseup', () => { chaveInput.type = 'password'; });
btnOlho.addEventListener('mouseleave', () => { chaveInput.type = 'password'; });

chaveInput.addEventListener('input', () => {
    const valor = chaveInput.value;
    barraForca.className = 'barra-forca';

    if (valor.length >= 12) {
        barraForca.classList.add('forte');
    } else if (valor.length >= 8) {
        barraForca.classList.add('media');
    } else if (valor.length >= 4) {
        barraForca.classList.add('fraca');
    }
});

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = projetoIdInput.value;
    const orcamentoInformado = Number(orcamentoInput.value);

    let totalAtual = projetosGlobais.reduce((acc, p) => acc + Number(p.orcamento), 0);
    if (id) {
        const projetoAntigo = projetosGlobais.find(p => p.id == id);
        if (projetoAntigo) totalAtual -= Number(projetoAntigo.orcamento);
    }

    if (orcamentoInformado <= 0 || (totalAtual + orcamentoInformado) > LIMITE_GLOBAL) {
        alert('Orçamento inválido ou saldo insuficiente!');
        return;
    }

    const dadosProjeto = {
        codigo: codigoInput.value,
        titulo: tituloInput.value,
        descricao: descricaoInput.value,
        orcamento: orcamentoInformado,
        chave_acesso: chaveInput.value
    };

    const metodo = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/${id}` : API_URL;

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosProjeto)
        });

        if (resposta.status === 409) {
            alert('Já existe um projeto cadastrado com este código!');
            return;
        }

        if (resposta.ok) {
            form.reset();
            projetoIdInput.value = ''; 
            charsRestantes.textContent = '140';
            carregarProjetos();

            btnSalvar.disabled = true;
            let tempo = 3;
            btnSalvar.textContent = `Aguarde ${tempo}s...`;
            
            const timerSpam = setInterval(() => {
                tempo--;
                if (tempo > 0) {
                    btnSalvar.textContent = `Aguarde ${tempo}s...`;
                } else {
                    clearInterval(timerSpam);
                    btnSalvar.disabled = false;
                    btnSalvar.textContent = 'Salvar Projeto';
                }
            }, 1000);
        }
    } catch (err) {
        console.error('Erro ao salvar projeto:', err);
    }
});

window.preencherEdicao = function(id) {
    const projeto = projetosGlobais.find(p => p.id == id);
    if (projeto) {
        projetoIdInput.value = projeto.id;
        codigoInput.value = projeto.codigo;
        tituloInput.value = projeto.titulo;
        descricaoInput.value = projeto.descricao;
        orcamentoInput.value = projeto.orcamento;
        chaveInput.value = projeto.chave_acesso;
        charsRestantes.textContent = 140 - projeto.descricao.length;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
};

window.excluirProjeto = function(id) {
    if (confirm('Deseja realmente excluir este projeto?')) {
        fetch(`${API_URL}/${id}`, { method: 'DELETE' })
            .then(res => {
                if (res.ok) carregarProjetos();
            })
            .catch(err => console.error('Erro ao excluir:', err));
    }
};

btnTema.addEventListener('click', () => {
    document.body.classList.toggle('modo-escuro');
    if (document.body.classList.contains('modo-escuro')) {
        btnTema.textContent = 'Voltar ao Claro';
    } else {
        btnTema.textContent = 'Ativar Modo Escuro';
    }
});

let segundosRestantes = 25 * 60; 
let intervaloPomodoro = null;
let ciclosConcluidos = 0;

function atualizarVisorPomodoro() {
    const minutos = Math.floor(segundosRestantes / 60);
    const segundos = segundosRestantes % 60;
    visorPomodoro.textContent = `${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
}

btnIniciar.addEventListener('click', () => {
    if (intervaloPomodoro !== null) return;

    intervaloPomodoro = setInterval(() => {
        if (segundosRestantes > 0) {
            segundosRestantes--;
            atualizarVisorPomodoro();
        } else {
            clearInterval(intervaloPomodoro);
            intervaloPomodoro = null;
            ciclosConcluidos++;
            contadorCiclosSpan.textContent = ciclosConcluidos;
            visorPomodoro.textContent = "Concluído!";
        }
    }, 1000);
});

btnPausar.addEventListener('click', () => {
    clearInterval(intervaloPomodoro);
    intervaloPomodoro = null;
});

btnReiniciar.addEventListener('click', () => {
    clearInterval(intervaloPomodoro);
    intervaloPomodoro = null;
    segundosRestantes = 25 * 60;
    atualizarVisorPomodoro();
});

atualizarVisorPomodoro();