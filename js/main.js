document.addEventListener('DOMContentLoaded', () => {
    // Esconde loading após carregamento
    setTimeout(() => document.getElementById('loadingScreen').style.display = 'none', 1000);

    // Navegação entre telas
    document.querySelectorAll('[data-screen]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const screenId = e.target.getAttribute('data-screen');
            showScreen(screenId);
        });
    });

    // Formulário Tela 1
    document.getElementById('playerForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const clubId = document.getElementById('clubIdInput').value;
        const playerId = document.getElementById('playerIdInput').value;
        try {
            const result = await validatePlayer(clubId, playerId);
            if (result.valid) {
                document.getElementById('playerInfo').innerHTML = `<p>Clube: ${clubId}</p><p>Jogador: ${result.name}</p>`;
                showScreen('screen2');
            } else {
                showError('error1', 'Dados inválidos');
            }
        } catch (err) {
            showError('error1', 'Erro na validação');
        }
    });

    // Seleção de valor Tela 2
    let amount = 0;
    document.querySelectorAll('.value-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            amount += parseFloat(btn.dataset.amount);
            updateAmountDisplay();
        });
    });
    document.getElementById('resetAmountBtn').addEventListener('click', () => {
        amount = 0;
        updateAmountDisplay();
    });
    document.getElementById('customAmount').addEventListener('input', (e) => {
        amount = parseFloat(e.target.value) || 0;
        updateAmountDisplay();
    });

    function updateAmountDisplay() {
        document.getElementById('amountDisplay').textContent = formatCurrency(amount);
    }

    // Gerar PIX
    document.getElementById('generatePixBtn').addEventListener('click', async () => {
        if (amount < 1) {
            showError('error2', 'Valor mínimo: R$ 1,00');
            return;
        }
        try {
            const pix = await generatePix(amount);
            document.getElementById('pixCode').textContent = pix.code;
            showScreen('screen3');
            // Simula confirmação
            setTimeout(() => {
                document.getElementById('paymentLoading').style.display = 'none';
                document.getElementById('paymentSuccess').style.display = 'block';
            }, 5000);
        } catch (err) {
            showError('error2', 'Erro ao gerar PIX');
        }
    });

    // Copiar PIX
    document.getElementById('copyPixBtn').addEventListener('click', () => {
        navigator.clipboard.writeText(document.getElementById('pixCode').textContent);
        showToast('Código copiado!');
    });

    function showScreen(id) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(id).classList.add('active');
    }

    function showError(id, msg) {
        const el = document.getElementById(id);
        el.textContent = msg;
        el.style.display = 'block';
    }
});

// ...existing code... (adicione mais lógica conforme necessário)