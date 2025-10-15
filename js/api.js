// api.js - Arquivo para chamadas de API (ex.: validação de IDs, geração de PIX).

// Configuração API Supabase e Fichaspay
const supabaseUrl = 'https://cciaocmkdoykiupxopzw.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNjaWFvY21rZG95a2l1cHhvcHp3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA0Nzk0NDEsImV4cCI6MjA3NjA1NTQ0MX0.uuJ7ZTiYI2U23NYERZbfDcUbb6NKjEu88SdEHctDw6s';
const fichaspayToken = '4212.dae88a929eb80a37b9d3f3537c733321';
const fichaspayBaseUrl = 'https://api.fichaspay.com/painel/chips/check';

// Inicialização do cliente Supabase
let supabaseClient;
try {
    supabaseClient = supabase.createClient(supabaseUrl, supabaseAnonKey);
    console.log('Cliente Supabase inicializado:', supabaseClient);
} catch(e) {
    console.error('Erro ao inicializar Supabase:', e);
}

// Função para buscar telefone no Supabase
async function checkPhoneInSupabase(phone) {
    console.log('Buscando telefone no Supabase:', phone.replace(/\D/g, ''));
    try {
        const { data, error } = await supabaseClient
            .from('jogadores')
            .select('*')
            .eq('telefone', phone.replace(/\D/g, ''));

        if (error) {
            console.error('Erro no Supabase:', error);
            return null;
        }
        console.log('Resultado Supabase:', data);
        return data && data.length > 0 ? data[0] : null;
    } catch (err) {
        console.error('Exceção ao buscar no Supabase:', err);
        return null;
    }
}

// Função para buscar jogador na API Fichaspay
async function checkPlayerInFichaspay(clubID, playerID, app) {
    console.log('Buscando jogador na Fichaspay:', clubID, playerID, app);
    try {
        const url = `${fichaspayBaseUrl}?clubID=${clubID}&playerID=${playerID}&app=${app}`;
        console.log('URL da requisição:', url);
        
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${fichaspayToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        const result = await response.json();
        console.log('Resposta Fichaspay bruta:', result);
        
        if (result && result.body && result.body.success && result.body.data) {
            console.log('Dados extraídos com sucesso:', result.body.data);
            return result.body.data;
        }
        
        if (result && result.success && result.data) {
            console.log('Dados extraídos do formato alternativo:', result.data);
            return result.data;
        }
        
        throw new Error('Estrutura de resposta não reconhecida');
    } catch (error) {
        console.error('Erro detalhado:', error);
        throw new Error('Falha ao processar dados do jogador');
    }
}