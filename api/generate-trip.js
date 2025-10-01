import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export default async function handler(request, response) {
    try {
        if (request.method !== 'POST') {
            return response.status(405).json({ error: 'Method Not Allowed' });
        }

        const { destino, data_inicio, data_fim, orcamento, interesses, ritmo } = request.body;

        if (!destino || !data_inicio || !data_fim) {
            return response.status(400).json({ error: 'Destino e datas são obrigatórios.' });
        }

        // --- PROMPT PARA O PLANEJADOR DE VIAGENS PERSONALIZADO ---
        const prompt = `
        Você é um agente de viagens especialista e entusiasta. Sua tarefa é criar um roteiro de viagem personalizado e detalhado com base nas preferências do usuário.

        Aqui estão os detalhes da viagem:
        - Destino: ${destino}
        - Data de Início: ${data_inicio}
        - Data de Fim: ${data_fim}
        - Orçamento: ${orcamento}
        - Interesses Principais: ${interesses}
        - Ritmo da Viagem: ${ritmo}

        Crie o roteiro seguindo estas regras:
        1. O roteiro deve cobrir todos os dias, do dia de início ao fim.
        2. As atividades devem ser agrupadas por proximidade geográfica para otimizar o tempo.
        3. As sugestões devem ser condizentes com o orçamento informado.
        4. Incorpore os interesses do usuário nas sugestões de atividades, restaurantes e passeios.
        5. Dê dicas práticas e úteis, como sugestões de transporte, pratos locais para experimentar ou melhores horários para visitar os locais.

        Formate sua resposta final estritamente como um único objeto JSON, com a seguinte estrutura:
        {
          "titulo_roteiro": "Um título criativo para a viagem.",
          "resumo_viagem": "Um parágrafo curto e inspirador sobre o que esperar da viagem.",
          "roteiro_diario": [
            {
              "dia": 1,
              "data": "A data correspondente (ex: 2025-10-25)",
              "titulo_dia": "Um tema para o dia (ex: 'Chegada e Exploração do Centro Histórico')",
              "atividades": [
                {
                  "horario": "Manhã (9:00 - 12:00)",
                  "titulo": "Nome da atividade",
                  "descricao": "Descrição detalhada da atividade, incluindo dicas e informações relevantes."
                },
                {
                  "horario": "Almoço (12:30 - 14:00)",
                  "titulo": "Sugestão de Restaurante",
                  "descricao": "Sugestão de um restaurante que se encaixe no orçamento e nos interesses, com dica de prato local."
                },
                {
                  "horario": "Tarde (14:30 - 17:00)",
                  "titulo": "Nome da atividade da tarde",
                  "descricao": "Descrição da atividade da tarde."
                }
              ]
            }
          ]
        }

        Certifique-se de que cada dia no array 'roteiro_diario' seja um objeto com a estrutura especificada.
        Não inclua nada na sua resposta além do objeto JSON.
        `;

        const completion = await openai.chat.completions.create({
            model: "gpt-4o",
            response_format: { type: "json_object" },
            messages: [{ role: "user", content: prompt }],
            max_tokens: 3500,
        });

        const aiResultString = completion.choices[0].message.content;
        const parsedResult = JSON.parse(aiResultString);

        return response.status(200).json(parsedResult);

    } catch (error) {
        console.error('Erro geral na função da API:', error);
        return response.status(500).json({ error: 'Falha interna do servidor.', details: error.message });
    }
}