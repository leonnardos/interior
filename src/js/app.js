// app.js - Script principal da aplicação

// Variáveis globais
let currentAmount = 0;
let playerData = null;
let currentClubId = '';
let currentPlayerId = '';
let checkPaymentInterval = null;

// Atualizar valor personalizado
document.getElementById('customAmount').addEventListener('input', function(e) {
    const value = parseFloat(e.target.value) || 0;
    currentAmount = value;
    updateAmountDisplay();
});

function updateAmountDisplay() {
    document.getElementById('amountDisplay').textContent = 
        'R$ ' + currentAmount.toFixed(2).replace('.', ',');
}

function addAmount(value) {
    currentAmount += value;
    document.getElementById('customAmount').value = currentAmount.toFixed(2);
    updateAmountDisplay();
}

function resetAmount() {
    currentAmount = 0;
    document.getElementById('customAmount').value = '0';
    updateAmountDisplay();
}

function goToScreen(screenNumber) {
    // Limpar interval de verificação se existir
    if (checkPaymentInterval) {
        clearInterval(checkPaymentInterval);
        checkPaymentInterval = null;
    }

    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('screen' + screenNumber).classList.add('active');
}

async function validatePlayer() {
    const clubIdInput = document.getElementById('clubIdInput');
    const playerIdInput = document.getElementById('playerIdInput');
    const clubId = clubIdInput.value.trim();
    const playerId = playerIdInput.value.trim();
    const errorDiv = document.getElementById('error1');

    if (!clubId || !playerId) {
        errorDiv.textContent = 'Por favor, preencha o ID do Clube e o ID do Jogador';
        errorDiv.style.display = 'block';
        return;
    }

    errorDiv.style.display = 'none';
    currentClubId = clubId;
    currentPlayerId = playerId;

    try {
        const response = await fetch(`${API_BASE_URL}/player-info`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ clubId, playerId })
        });

        const data = await response.json();

        if (data.success && data.player) {
            playerData = data.player;
            displayPlayerInfo();
            goToScreen(2);
        } else {
            errorDiv.textContent = 'Jogador não encontrado. Verifique os IDs informados.';
            errorDiv.style.display = 'block';
        }
    } catch (error) {
        errorDiv.textContent = 'Erro ao buscar informações. Tente novamente.';
        errorDiv.style.display = 'block';
        console.error('Erro:', error);
    }
}

function displayPlayerInfo() {
    const infoDiv = document.getElementById('playerInfo');
    infoDiv.innerHTML = `
        <div class="player-info-item">
            <span class="player-info-label">Nome:</span>
            <span class="player-info-value">${playerData.name}</span>
        </div>
        <div class="player-info-item">
            <span class="player-info-label">Clube:</span>
            <span class="player-info-value">${playerData.nameClub}</span>
        </div>
        <div class="player-info-item">
            <span class="player-info-label">ID Jogador:</span>
            <span class="player-info-value">${playerData.id}</span>
        </div>
        <div class="player-info-item">
            <span class="player-info-label">Saldo Atual:</span>
            <span class="player-info-value">R$ ${playerData.coin.toFixed(2).replace('.', ',')}</span>
        </div>
    `;
}

async function generatePix() {
    const errorDiv = document.getElementById('error2');

    if (currentAmount <= 0) {
        errorDiv.textContent = 'Por favor, selecione ou digite um valor válido (mínimo R$ 1,00)';
        errorDiv.style.display = 'block';
        return;
    }

    errorDiv.style.display = 'none';

    try {
        const response = await fetch(`${API_BASE_URL}/generate-pix`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                clubId: currentClubId,
                playerId: currentPlayerId,
                playerName: playerData.name,
                clubName: playerData.nameClub,
                amount: currentAmount
            })
        });

        const data = await response.json();

        if (data.success && data.pixCode) {
            document.getElementById('pixCode').textContent = data.pixCode;
            goToScreen(3);
            startPaymentCheck(data.transactionId);
        } else {
            errorDiv.textContent = 'Erro ao gerar código PIX. Tente novamente.';
            errorDiv.style.display = 'block';
        }
    } catch (error) {
        errorDiv.textContent = 'Erro ao gerar código PIX. Tente novamente.';
        errorDiv.style.display = 'block';
        console.error('Erro:', error);
    }
}

function copyPixCode() {
    const pixCode = document.getElementById('pixCode').textContent;
    navigator.clipboard.writeText(pixCode).then(() => {
        const btn = document.querySelector('.copy-btn');
        const originalText = btn.textContent;
        btn.textContent = '✓ Copiado!';
        btn.style.background = '#00ff00';
        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = 'linear-gradient(135deg, #FFD700, #FFA500)';
        }, 2000);
    }).catch(err => {
        alert('Erro ao copiar. Por favor, copie manualmente.');
    });
}

function startPaymentCheck(transactionId) {
    // Verificar pagamento a cada 5 segundos
    checkPaymentInterval = setInterval(async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/check-payment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ transactionId })
            });

            const data = await response.json();

            if (data.success && data.status === 'completed') {
                clearInterval(checkPaymentInterval);
                alert('✅ Pagamento confirmado! Depósito realizado com sucesso.\n\nSuas fichas já estão disponíveis!');
                location.reload();
            }
        } catch (error) {
            console.error('Erro ao verificar pagamento:', error);
        }
    }, 5000);
}