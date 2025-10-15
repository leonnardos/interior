const API_BASE_URL = 'http://localhost:3000/api'; // Alterar para a URL de produção

async function fetchPlayerInfo(clubId, playerId) {
    const response = await fetch(`${API_BASE_URL}/player-info`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clubId, playerId })
    });
    return response.json();
}

async function generatePixCode(data) {
    const response = await fetch(`${API_BASE_URL}/generate-pix`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return response.json();
}

async function checkPaymentStatus(transactionId) {
    const response = await fetch(`${API_BASE_URL}/check-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId })
    });
    return response.json();
}

export { fetchPlayerInfo, generatePixCode, checkPaymentStatus };