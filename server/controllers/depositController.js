const depositService = require('../services/depositService');

// Função para validar e processar o depósito
exports.processDeposit = async (req, res) => {
    const { clubId, playerId, amount } = req.body;

    // Validação dos dados de entrada
    if (!clubId || !playerId || !amount || amount <= 0) {
        return res.status(400).json({ success: false, message: 'Dados inválidos. Verifique o ID do clube, ID do jogador e o valor do depósito.' });
    }

    try {
        // Chama o serviço de depósito para processar a transação
        const result = await depositService.createDeposit(clubId, playerId, amount);

        if (result.success) {
            return res.status(200).json({ success: true, message: 'Depósito realizado com sucesso!', transactionId: result.transactionId });
        } else {
            return res.status(500).json({ success: false, message: 'Erro ao processar o depósito. Tente novamente.' });
        }
    } catch (error) {
        console.error('Erro ao processar depósito:', error);
        return res.status(500).json({ success: false, message: 'Erro interno do servidor. Tente novamente mais tarde.' });
    }
};