// Código para geração e manipulação de PIX

// Função para gerar PIX copia e cola
function gerarPix({ chavePix, nome, cidade, valor, txid = '' }) {
    function formatId(id, value) {
        const len = value.length.toString().padStart(2, '0');
        return `${id}${len}${value}`;
    }
    
    const merchantAccount = [
        formatId('00', 'BR.GOV.BCB.PIX'),
        formatId('01', chavePix)
    ].join('');
    
    const merchantAccountFull = formatId('26', merchantAccount);
    const txidField = txid ? `05${txid.length.toString().padStart(2, '0')}${txid}` : '';
    
    let payload = [
        formatId('00', '01'),
        formatId('01', '12'),
        merchantAccountFull,
        '52040000',
        '5303986',
        formatId('54', parseFloat(valor).toFixed(2)),
        '5802BR',
        formatId('59', nome.toUpperCase().substring(0,25)),
        formatId('60', cidade.toUpperCase().normalize("NFD").replace(/[^A-Z ]/g, '').substring(0,15)),
        txidField ? `62${txidField.length + 2}${txidField}` : ''
    ].filter(Boolean).join('');
    
    // CRC16
    const polinomio = 0x1021;
    let crc = 0xFFFF;
    let bytes = (payload + "6304").split('').map(c => c.charCodeAt(0));
    for (let b of bytes) {
        crc ^= (b << 8);
        for (let i = 0; i < 8; i++) {
            if ((crc & 0x8000) !== 0) crc = ((crc << 1) ^ polinomio) & 0xFFFF;
            else crc = (crc << 1) & 0xFFFF;
        }
    }
    const crc_hex = crc.toString(16).toUpperCase().padStart(4, '0');
    return payload + '6304' + crc_hex;
}

// Função para copiar o código PIX
function copyPixCode() {
    if (window.pixCodeValue) {
        navigator.clipboard.writeText(window.pixCodeValue)
            .then(() => {
                // Criar e mostrar o toast
                showToast('Código PIX copiado!');
                
                // Mudar ícone temporariamente para feedback visual
                const copyBtn = document.getElementById('copyPixBtn');
                const originalHTML = copyBtn.innerHTML;
                copyBtn.innerHTML = '✓'; // Ícone de verificação
                
                setTimeout(() => {
                    copyBtn.innerHTML = originalHTML;
                }, 2000);
            })
            .catch(err => {
                console.error('Erro ao copiar o código PIX: ', err);
                showError('error2', 'Não foi possível copiar o código PIX');
            });
    }
}

// Função para mostrar toast
function showToast(message) {
    // Remover toast existente, se houver
    const existingToast = document.querySelector('.toast-notification');
    if (existingToast) {
        document.body.removeChild(existingToast);
    }
    
    // Criar novo toast
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.textContent = message;
    
    // Adicionar ao body
    document.body.appendChild(toast);
    
    // Trigger reflow para aplicar a transição corretamente
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);
    
    // Remover após 3 segundos
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                document.body.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

// Função para mostrar erro
function showError(id, message) {
    const errorElement = document.getElementById(id);
    if (errorElement) {
        errorElement.textContent = message;
    }
}
