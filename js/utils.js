// utils.js - Arquivo de utilitários

function formatCurrency(value) {
    return 'R$ ' + value.toFixed(2).replace('.', ',');
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.className = 'toast';
    document.getElementById('toastContainer').appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ...adicione mais utilitários conforme necessário...