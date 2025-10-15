// Funções de UI e manipulação do DOM

// Formatação de telefone
function formatPhone(value) {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 2) return `(${numbers}`;
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
}

// Funções para localStorage
function savePhoneToLocal(phone) {
    try {
        localStorage.setItem('lastPhone', phone);
        console.log('Telefone salvo:', phone);
    } catch (e) {
        console.error('Erro ao salvar telefone:', e);
    }
}

function getLastPhone() {
    try {
        return localStorage.setItem('lastPhone') || '';
    } catch (e) {
        console.error('Erro ao recuperar telefone:', e);
        return '';
    }
}

// Navegação entre telas
function showScreen(id) {
    console.log('Mostrando tela:', id);
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

function showError(id, msg) {
    console.log('Mostrando erro:', msg);
    const el = document.getElementById(id);
    el.textContent = msg;
    el.style.display = 'block';
}

// Formatar valor como moeda
function formatCurrency(value) {
    return value.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        minimumFractionDigits: 2
    });
}

// Atualizar exibição do valor
function updateAmountDisplay(amount) {
    document.getElementById('amountDisplay').textContent = formatCurrency(amount);
}
