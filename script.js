// VARIÁVEIS GLOBAIS PARA DADOS FISCAIS
let cnaeOptions = []; // Carregada via API do IBGE
let cfopOptions = []; // Carregada via Lista Estática
let cstSaidaOptions = []; // Carregada via Lista Estática (CST para Normal)
let cstEntradaOptions = []; // Carregada via Lista Estática (CST para Normal)
let csosnCstOptions = []; // Carregada via Lista Estática (CSOSN para Simples)

// ===========================================================================================
//                                  DATASETS ESTÁTICOS
// ===========================================================================================

// Lista estática e robusta para CFOP (Códigos Fiscais de Operações e Prestações)
const STATIC_CFOP_DATA = {
    // CFOP VENDA DENTRO DO ESTADO
    CFOP: [
        { value: "5101", text: "5101 - Venda de produção do estabelecimento" },
        { value: "5102", text: "5102 - Venda de mercadoria adquirida ou recebida de terceiros" },
        { value: "5103", text: "5103 - Venda de produção do estabelecimento, efetuada fora do estabelecimento" },
        { value: "5104", text: "5104 - Venda de mercadoria adquirida ou recebida de terceiros, efetuada fora do estabelecimento." },
        { value: "5107", text: "5107 - Venda de produção do estabelecimento, destinada a não contribuinte." },
        { value: "5108", text: "5108 - Venda de mercadoria adquirida ou recebida de terceiros, destinada a não contribuinte" },
        { value: "5408", text: "5408 - Venda de mercadoria, adquirida ou recebida de terceiros, sujeita ao regime de substituição tributária, na condição de contribuinte substituído." },
        // CFOP VENDA FORA DO ESTADO
        { value: "6101", text: "6101 - Venda de produção do estabelecimento" },
        { value: "6102", text: "6102 - Venda de mercadoria adquirida ou recebida de terceiros" },
        { value: "6103", text: "6103 - Venda de produção do estabelecimento, efetuada fora do estabelecimento" },
        { value: "6104", text: "6104 - Venda de mercadoria adquirida ou recebida de terceiros, efetuada fora do estabelecimento." },
        { value: "6107", text: "6107 - Venda de produção do estabelecimento, destinada a não contribuinte." },
        { value: "6108", text: "6108 - Venda de mercadoria adquirida ou recebida de terceiros, destinada a não contribuinte" },
        { value: "6408", text: "6408 - Venda de mercadoria, adquirida ou recebida de terceiros, sujeita ao regime de substituição tributária, na condição de contribuinte substituído." },
    ]
};


// Lista estática e robusta para CST/CSOSN (Códigos de Situação Tributária)
const STATIC_CST_CSOSN_DATA = {
    // Para Regimes Normais (Lucro Presumido/Real)
    CST: [
        { value: "00", text: "00 - Tributada Integralmente" },
        { value: "10", text: "10 - Tributada e com cobrança do ICMS por substituição tributária" },
        { value: "20", text: "20 - Com redução de base de cálculo" },
        { value: "40", text: "40 - Isenta" },
        { value: "41", text: "41 - Não Tributada" },
        { value: "60", text: "60 - ICMS cobrado anteriormente por substituição tributária" },
    ],
    CST_SAIDA: [
        { value: "00", text: "00 - Tributada Integralmente" },
        { value: "10", text: "10 - Tributada e com cobrança do ICMS por substituição tributária" },
        { value: "20", text: "20 - Com redução de base de cálculo" },
        { value: "40", text: "40 - Isenta" },
        { value: "41", text: "41 - Não Tributada" },
        { value: "60", text: "60 - ICMS cobrado anteriormente por substituição tributária" },
    ],
    // Para Simples Nacional
    CSOSN: [
        { value: "101", text: "101 - Tributada pelo Simples Nacional com permissão de crédito" },
        { value: "102", text: "102 - Tributada pelo Simples Nacional sem permissão de crédito" },
        { value: "103", text: "103 - Isenção do ICMS no Simples Nacional para faixa de receita bruta" },
        { value: "201", text: "201 - Tributada pelo Simples Nacional com permissão de crédito e com cobrança do ICMS por substituição tributária" },
        { value: "202", text: "202 - Tributada pelo Simples Nacional sem permissão de crédito e com cobrança do ICMS por substituição tributária" },
        { value: "300", text: "300 - Imune" },
        { value: "400", text: "400 - Não tributada pelo Simples Nacional" },
        { value: "500", text: "500 - ICMS cobrado anteriormente por substituição tributária (substituído)" },
        { value: "900", text: "900 - Outros" },
    ]
};

// ===========================================================================================
//                                FUNÇÕES DE UTILITY
// ===========================================================================================

/**
 * Função genérica para buscar dados de API
 * @param {string} url - A URL da API
 * @returns {Array} - Lista de dados ou array vazio em caso de falha
 */
async function fetchData(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            console.error(`Erro de HTTP: ${response.status} ao buscar ${url}`);
            alert(`Erro ao carregar dados de ${url}. Status: ${response.status}`);
            return [];
        }
        return await response.json();
    } catch (error) {
        // Isso normalmente acontece ao executar localmente (CORS)
        console.error(`Falha ao buscar dados de ${url}:`, error);
        alert(`Não foi possível carregar os dados de ${url}. Usando dados de fallback se disponíveis. Tente rodar em um servidor local (ex: Live Server).`);
        return [];
    }
}

/**
 * Preenche um elemento <select> com opções.
 * @param {string} selector - O seletor CSS do <select>
 * @param {Array} options - Array de objetos { value, text }
 * @param {boolean} includeEmpty - Incluir uma opção vazia no topo
 * @param {HTMLElement} [context=document] - O elemento onde a busca será realizada.
 */
function populateSelect(selector, options, includeEmpty = true, context = document) {
    const selects = context.querySelectorAll(selector);
    selects.forEach(select => {
        const selectedValue = select.value;
        select.innerHTML = '';
        if (includeEmpty) {
            const defaultOption = document.createElement('option');
            defaultOption.value = "";
            defaultOption.textContent = "Selecione...";
            select.appendChild(defaultOption);
        }
        options.forEach(optionData => {
            const option = document.createElement('option');
            option.value = optionData.value;
            option.textContent = optionData.text;
            select.appendChild(option);
            if (optionData.value === selectedValue) {
                option.selected = true;
            }
        });
        select.value = selectedValue;
    });
}

// ===========================================================================================
//                         FUNÇÕES DE CARREGAMENTO E INICIALIZAÇÃO
// ===========================================================================================

/**
 * Carrega todos os dados fiscais (CNAE via API, CFOP, CST/CSOSN via estático)
 */
async function loadFiscalData() {
    const cnaeData = await fetchData('https://servicodados.ibge.gov.br/api/v2/cnae/subclasses');
    cnaeOptions = cnaeData.map(cnae => ({
        value: cnae.id,
        text: `${cnae.id} - ${cnae.descricao}`
    }));

    cfopOptions = STATIC_CFOP_DATA.CFOP.map(cfop => ({
        value: cfop.value,
        text: cfop.text
    }));

    cstSaidaOptions = STATIC_CST_CSOSN_DATA.CST_SAIDA;
    cstEntradaOptions = STATIC_CST_CSOSN_DATA.CST;
    csosnCstOptions = STATIC_CST_CSOSN_DATA.CSOSN;

    populateSelect('#cnaeMEI', cnaeOptions);
    populateSelect('#atividadeSimples', cnaeOptions);

    document.querySelectorAll('.codigo-fiscal-item').forEach(item => {
        populateTributacaoSelects(item);
    });

    console.log('Dados Fiscais (CNAE, CFOP, CST/CSOSN) carregados com sucesso.');
}

/**
 * Preenche os selects de CFOP e CSOSN/CST em uma nova seção de tributação.
 * @param {HTMLElement} sectionElement - O elemento div da seção de tributação.
 */
function populateTributacaoSelects(sectionElement) {
    populateSelect('[id^="cfopVenda"]', cfopOptions, true, sectionElement);
    const selectsToClear = sectionElement.querySelectorAll('[id^="csosnCst"]');
    selectsToClear.forEach(select => {
        select.innerHTML = '<option value="">Selecione...</option>';
    });
}


// ===========================================================================================
//                                 LÓGICA DO FORMULÁRIO
// ===========================================================================================

let fiscalCodeCounter = 0;
function addFiscalCodeSection() {
    const currentRegime = document.getElementById('regimeTributario').value;
    const container = document.getElementById('codigosContainer');
    const template = document.getElementById('templateUnificada');
    const clone = template.content.cloneNode(true);
    const newSection = clone.querySelector('.form-section');
    newSection.classList.add('codigo-fiscal-item');
    newSection.dataset.index = fiscalCodeCounter;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn-remove-section';
    removeBtn.textContent = 'Remover Tributação';
    removeBtn.onclick = () => removeFiscalCodeSection(newSection);
    newSection.appendChild(removeBtn);

    newSection.querySelectorAll('[id]').forEach(el => {
        const oldId = el.id;
        const newId = `${oldId}-${fiscalCodeCounter}`;
        el.id = newId;
        const label = newSection.querySelector(`label[for="${oldId}"]`);
        if (label) {
            label.setAttribute('for', newId);
        }
    });

    container.appendChild(newSection);
    populateTributacaoSelects(newSection);
    handleDynamicCSTCSOSN(currentRegime, newSection);
    fiscalCodeCounter++;
}

function removeFiscalCodeSection(sectionElement) {
    if (confirm('Tem certeza que deseja remover esta configuração de tributação?')) {
        sectionElement.remove();
    }
}

function handleRegimeChange() {
    const regime = document.getElementById('regimeTributario').value;
    document.querySelectorAll('.regime-specific, .impostos-regime, .csosn-cst-regime').forEach(el => el.style.display = 'none');

    if (regime === 'mei') {
        document.getElementById('camposMEI').style.display = 'block';
        document.getElementById('impostosMEI').style.display = 'block';
        document.querySelectorAll('.csosn-mei').forEach(el => el.style.display = 'flex');
    } else if (regime === 'simples') {
        document.getElementById('camposSimples').style.display = 'block';
        document.getElementById('impostosSimples').style.display = 'block';
        document.querySelectorAll('.csosn-simples').forEach(el => {
            el.style.display = 'flex';
            populateSelect('#cstSaidaSimples', csosnCstOptions);
            populateSelect('#cstEntradaSimples', csosnCstOptions);
        });
    } else if (regime === 'presumido' || regime === 'real') {
        if (regime === 'presumido') {
            document.getElementById('camposPresumido').style.display = 'block';
        }
        document.getElementById('impostosPresumidoReal').style.display = 'block';
        document.querySelectorAll('.cst-presumido-real').forEach(el => {
            el.style.display = 'flex';
            populateSelect('#cstSaidaPresumidoReal', cstSaidaOptions);
            populateSelect('#cstEntradaPresumidoReal', cstEntradaOptions);
        });
    }
    handleDynamicCSTCSOSN(regime);
}


// ====================================================================================================
// =====               INÍCIO DA FUNÇÃO CORRIGIDA DE FORMA DEFINITIVA               =====
// ====================================================================================================

/**
 * Controla a exibição, o rótulo e a população dos campos CSOSN/CST nas seções dinâmicas.
 * ESTA VERSÃO DEFINE OS NOMES DAS ETIQUETAS DIRETAMENTE PARA EVITAR ERROS.
 * @param {string} [regime] - O regime tributário atual.
 * @param {HTMLElement} [targetSection] - Opcional. A seção específica a ser atualizada.
 */
function handleDynamicCSTCSOSN(regime = null, targetSection = null) {
    const currentRegime = regime || document.getElementById('regimeTributario').value;
    const isSimplesOrMei = currentRegime === 'mei' || currentRegime === 'simples';

    let optionsToPopulate = [];
    // Define os nomes exatos das etiquetas com base no regime
    const labels = {
        contribuinte: "CSOSN/CST Venda para Contribuinte",
        naoContribuinte: "CSOSN/CST Venda para Não Contribuinte",
        revendedor: "CSOSN/CST Venda para Revendedor ST"
    };

    if (isSimplesOrMei) {
        optionsToPopulate = STATIC_CST_CSOSN_DATA.CSOSN;
        labels.contribuinte = "CSOSN Venda para Contribuinte";
        labels.naoContribuinte = "CSOSN Venda para Não Contribuinte";
        labels.revendedor = "CSOSN Venda para Revendedor";
    } else if (currentRegime === 'presumido' || currentRegime === 'real') {
        optionsToPopulate = STATIC_CST_CSOSN_DATA.CST;
        labels.contribuinte = "CST Venda para Contribuinte";
        labels.naoContribuinte = "CST Venda para Não Contribuinte";
        labels.revendedor = "CST Venda para Revendedor";
    }

    const sectionsToUpdate = targetSection ? [targetSection] : document.querySelectorAll('.codigo-fiscal-item');

    sectionsToUpdate.forEach(section => {
        // Encontra os 3 grupos de campos dentro da seção
        const groupContribuinte = section.querySelector('[id^="csosnCstContribuinte"]')?.closest('.cst-dynamic-group');
        const groupNaoContribuinte = section.querySelector('[id^="csosnCstNaoContribuinte"]')?.closest('.cst-dynamic-group');
        const groupRevendedor = section.querySelector('[id^="csosnCstRevendedor"]')?.closest('.cst-dynamic-group');

        // Se o regime for aplicável (tem opções para popular)
        if (optionsToPopulate.length > 0) {
            if (groupContribuinte) {
                groupContribuinte.querySelector('label').textContent = labels.contribuinte;
                populateSelect(`#${groupContribuinte.querySelector('select').id}`, optionsToPopulate, true);
                groupContribuinte.style.display = 'flex';
            }
            if (groupNaoContribuinte) {
                groupNaoContribuinte.querySelector('label').textContent = labels.naoContribuinte;
                populateSelect(`#${groupNaoContribuinte.querySelector('select').id}`, optionsToPopulate, true);
                groupNaoContribuinte.style.display = 'flex';
            }
            if (groupRevendedor) {
                groupRevendedor.querySelector('label').textContent = labels.revendedor;
                populateSelect(`#${groupRevendedor.querySelector('select').id}`, optionsToPopulate, true);
                groupRevendedor.style.display = 'flex';
            }
        } else {
            // Esconde os campos se o regime não for aplicável
            if (groupContribuinte) groupContribuinte.style.display = 'none';
            if (groupNaoContribuinte) groupNaoContribuinte.style.display = 'none';
            if (groupRevendedor) groupRevendedor.style.display = 'none';
        }
    });
}

// ====================================================================================================
// =====                FIM DA FUNÇÃO CORRIGIDA DE FORMA DEFINITIVA                =====
// ====================================================================================================


function serializeForm(form) {
    const formData = new FormData(form);
    const data = {};
    for (const [key, value] of formData) {
        data[key] = value;
    }
    const codigosFiscais = [];
    document.querySelectorAll('#codigosContainer .codigo-fiscal-item').forEach(section => {
        const item = {};
        section.querySelectorAll('input, select').forEach(input => {
            const nameMatch = input.id.match(/^([a-zA-Z]+)/);
            const name = nameMatch ? nameMatch[1] : input.id;
            if (input.closest('.form-row, .form-field')?.style.display !== 'none' && !input.disabled) {
                item[name] = input.value;
            }
        });
        if (Object.keys(item).length > 0) {
            codigosFiscais.push(item);
        }
    });
    data.codigosFiscais = codigosFiscais;
    return data;
}

async function sendForm(formData) {
    const submitBtn = document.getElementById('submitBtn');
    const form = document.getElementById('tributacaoForm');
    const enviarParaDeclarante = document.getElementById('enviarParaDeclarante').checked;

    const templateParams = {
        to_name: formData.razaoSocial || 'Contribuinte',
        from_name: formData.nomeDeclarante || 'Declarante',
        contribuinte_email: formData.emailContribuinte,
        declarante_email: formData.emailDeclarante,
        telefone_contribuinte: formData.telefoneContribuinte,
        form_data_json: JSON.stringify(formData, null, 2),
        enviar_para_declarante: enviarParaDeclarante ? 'Sim' : 'Não',
        ...formData
    };

    try {
        await emailjs.send('service_n3u529j', 'template_5q34l39', templateParams);
        alert('Configuração de Tributação enviada com sucesso!');
        form.reset();
        handleRegimeChange();
        document.getElementById('codigosContainer').innerHTML = '';
        fiscalCodeCounter = 0;
        addFiscalCodeSection();
    } catch (error) {
        console.error('Falha ao enviar o formulário:', error);
        alert('Falha ao enviar a Configuração. Tente novamente.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Enviar Configuração';
    }
}

function handleGeneratePDF() {
    const form = document.getElementById('tributacaoForm');
    const formData = serializeForm(form);
    const dataString = JSON.stringify(formData, null, 2);
    const blob = new Blob([dataString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Tributacao_${formData.razaoSocial || 'Dados'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    alert('Dados do Formulário exportados para JSON com sucesso.');
}

// ===========================================================================================
//                                 INICIALIZAÇÃO
// ===========================================================================================

document.addEventListener('DOMContentLoaded', () => {
    (function () {
        emailjs.init("9ehedu3izW6yDzA2W");
    })();

    const form = document.getElementById('tributacaoForm');
    const regimeSelect = document.getElementById('regimeTributario');
    const addCodeBtn = document.getElementById('addFiscalCodeBtn');
    const generatePdfBtn = document.getElementById('generatePDFBtn');
    const submitBtn = document.getElementById('submitBtn');

    loadFiscalData();
    addCodeBtn.addEventListener('click', addFiscalCodeSection);
    regimeSelect.addEventListener('change', handleRegimeChange);
    generatePdfBtn.addEventListener('click', handleGeneratePDF);
    addFiscalCodeSection();
    handleRegimeChange();

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando...';
        const formData = serializeForm(form);
        await sendForm(formData);
    });
});