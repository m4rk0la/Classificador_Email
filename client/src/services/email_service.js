const API_BASE_URL = 'http://localhost:8000';  

/**
 * Envia o texto do email ou arquivo para o backend FastAPI para análise.
 * @param {string|null} emailText - O conteúdo do email a ser analisado (ou null se for arquivo).
 * @param {File|null} file - O arquivo a ser analisado (ou null se for texto).
 * @returns {Promise<{categoria: string, resposta: string}>} O resultado da análise.
 */
export async function analisarEmail(emailText, file) {
    try {
        const formData = new FormData();
        
        if (file) {
            formData.append('file', file);
        }
        if (emailText) {
            formData.append('email_text', emailText);
        }

        const response = await fetch(`${API_BASE_URL}/api/analisar`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || `Erro HTTP: ${response.status}`);
        }

        return await response.json();

    } catch (error) {
        console.error("Falha ao analisar o email:", error);
        throw error;
    }
}

/**
 * Envia feedback de correção para o backend
 */
export async function enviarFeedback(feedbackData) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/feedback`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(feedbackData),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || `Erro HTTP: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Erro ao enviar feedback:', error);
        throw error;
    }
}

/**
 * Obtém estatísticas dos feedbacks recebidos
 */
export async function obterEstatisticasFeedback() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/feedback/estatisticas`);

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || `Erro HTTP: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Erro ao obter estatísticas:', error);
        throw error;
    }
}

/**
 * Lista os últimos feedbacks recebidos
 */
export async function listarFeedbacks(limite = 50) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/feedback/listar?limite=${limite}`);

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || `Erro HTTP: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Erro ao listar feedbacks:', error);
        throw error;
    }
}

/**
 * Solicita o retreinamento do modelo
 */
export async function solicitarRetreinar() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/retreinar`, {
            method: 'POST',
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || `Erro HTTP: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Erro ao solicitar retreinamento:', error);
        throw error;
    }
}