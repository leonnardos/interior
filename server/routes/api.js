const express = require('express');
const router = express.Router();
const depositController = require('../controllers/depositController');

// Rota para obter informações do jogador
router.post('/player-info', depositController.getPlayerInfo);

// Rota para gerar código PIX
router.post('/generate-pix', depositController.generatePix);

// Rota para verificar o status do pagamento
router.post('/check-payment', depositController.checkPayment);

module.exports = router;