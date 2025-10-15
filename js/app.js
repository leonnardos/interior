// Arquivo principal da aplicação

let currentAmount = 0;

// Inicialização da aplicação
document.addEventListener('DOMContentLoaded', () => {
    console.log('Página carregada. Iniciando scripts...');
    initApp();
});

function initApp() {
    // Esconder loading screen
    setTimeout(() => {
        document.getElementById('loadingScreen').style.display = 'none';
    }, 800);
    
    // Carregar último telefone usado
    const lastPhone = getLastPhone();
    if (lastPhone) {
        document.getElementById('phoneInput').value = lastPhone;
    }
    
    // Adicionar event listeners
    setupEventListeners();
    
    // Inicializar display de valor
    updateAmountDisplay(currentAmount);
    
    console.log('Scripts carregados com sucesso.');
}

function setupEventListeners() {
    // Input de telefone
    document.getElementById('phoneInput').addEventListener('input', function(e) {
        e.target.value = formatPhone(e.target.value);
    });
    
    // Botão continuar do step 1
    document.getElementById('btnStep1').addEventListener('click', handleStep1);
    
    // Botões de navegação entre telas
    document.querySelectorAll('[data-screen]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const screenId = e.target.getAttribute('data-screen');
            showScreen(screenId);
        });
    });
    
    // Botões de valor
    document.querySelectorAll('.value-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const incrementValue = parseFloat(btn.getAttribute('data-amount'));
            currentAmount += incrementValue;
            document.getElementById('customAmount').value = currentAmount;
            updateAmountDisplay(currentAmount);
        });
    });
    
    // Input de valor personalizado
    document.getElementById('customAmount').addEventListener('input', (e) => {
        currentAmount = parseFloat(e.target.value) || 0;
        updateAmountDisplay(currentAmount);
    });
    
    // Botão gerar PIX
    document.getElementById('generatePixBtn').addEventListener('click', handleGeneratePix);
}

// Manipulador do Step 1
async function handleStep1() {
    console.log('Botão Continuar clicado.');
    const input = document.getElementById('phoneInput').value;
    const numbers = input.replace(/\D/g, '');
    
    if (numbers.length !== 11) {
        showError('error1', 'Digite um telefone válido (DDD + 9 dígitos)');
        return;
    }

    // Mostrar loader
    document.querySelector('#btnStep1 .btn-text').style.display = 'none';
    document.querySelector('#btnStep1 .btn-loader').style.display = 'block';

    try {
        // Busca no Supabase
        const supabaseData = await checkPhoneInSupabase(input);
        if (!supabaseData) {
            showError('error1', 'Telefone não encontrado na base de dados');
            return;
        }

        // Salvar o telefone no localStorage
        savePhoneToLocal(input);
        
        console.log('Dados encontrados no Supabase:', supabaseData);

        // Busca na API Fichaspay
        const playerData = await checkPlayerInFichaspay(
            supabaseData.clubID || '641951',
            supabaseData.playerID || '288485',
            supabaseData.app || '1'
        );

        // Salvar dados combinados
        window.playerData = { ...supabaseData, ...playerData };
        console.log('Dados do jogador combinados:', window.playerData);

        // Preencher Tela 2 - Usando a função renderPlayerCard para layout horizontal
        if (window.renderPlayerCard) {
            document.getElementById('playerInfo').innerHTML = window.renderPlayerCard(playerData);
        } else {
            // Fallback caso a função não esteja disponível
            document.getElementById('playerInfo').innerHTML = `
                <div class="player-header">
                    <img src="${playerData.picture}" alt="${playerData.name}" class="player-photo">
                    <div class="player-details">
                        <p><strong>Nome:</strong> ${playerData.name}</p>
                        <p><strong>ID Jogador:</strong> ${playerData.id}</p>
                        <p><strong>Clube:</strong> ${playerData.nameClub}</p>
                        <p><strong>Fichas atuais:</strong> ${playerData.coin}</p>
                    </div>
                </div>
            `;
        }

        showScreen('screen2');
        console.log('Navegando para screen2.');
    } catch (err) {
        console.error('Erro geral:', err);
        showError('error1', err.message || 'Erro ao buscar dados do jogador. Tente novamente.');
    } finally {
        // Esconder loader
        document.querySelector('#btnStep1 .btn-text').style.display = 'inline-block';
        document.querySelector('#btnStep1 .btn-loader').style.display = 'none';
    }
}

// Manipulador para gerar PIX
function handleGeneratePix() {
    // Verificar valor
    if (currentAmount <= 0) {
        showError('error2', 'Selecione um valor para o depósito');
        return;
    }
    
    // Gerar código PIX
    const pixCode = gerarPix({
        chavePix: 'pixinterior@gmail.com',
        nome: 'Fichas Interior',
        cidade: 'São Paulo',
        valor: currentAmount,
        txid: 'INTERIOR' + currentAmount + Date.now().toString().slice(-6)
    });
    
    // Esconder área de seleção de valor
    document.getElementById('valueSelectionArea').classList.add('hidden');
    
    // Mostrar área do PIX
    const pixArea = document.getElementById('pixArea');
    pixArea.style.display = 'block';
    
    // Truncar o código PIX para 45 caracteres com ... se necessário
    const truncatedPixCode = pixCode.length > 45 ? pixCode.substring(0, 45) + '...' : pixCode;
    
    // Preencher o código PIX truncado na tela
    document.getElementById('pixCode').textContent = truncatedPixCode;
    
    // Ocultar o botão "Gerar PIX"
    const btnGenerate = document.getElementById('generatePixBtn');
    btnGenerate.style.display = 'none';
    
    // Mudar o botão "Voltar" para recarregar a página
    const btnVoltar = document.querySelector('[data-screen="step1"]');
    btnVoltar.textContent = 'Voltar';
    btnVoltar.onclick = function() {
        location.reload();
    };
    
    // Salvar o código PIX completo para cópia
    window.pixCodeValue = pixCode;
    
    // Adicionar event listener para o botão de cópia
    document.getElementById('copyPixBtn').addEventListener('click', copyPixCode);
}
