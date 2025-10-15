const axios = require('axios');

const PIX_API_URL = 'https://api.pix.com'; // URL da API de geração de PIX

async function generatePixCode(data) {
    try {
        const response = await axios.post(`${PIX_API_URL}/generate`, data);
        return response.data;
    } catch (error) {
        throw new Error('Erro ao gerar código PIX: ' + error.message);
    }
}

async function checkPaymentStatus(transactionId) {
    try {
        const response = await axios.post(`${PIX_API_URL}/check-payment`, { transactionId });
        return response.data;
    } catch (error) {
        throw new Error('Erro ao verificar status do pagamento: ' + error.message);
    }
}

module.exports = {
    generatePixCode,
    checkPaymentStatus
};