// ============================================================================
// AULA 13 - ALUNO 29: BILHETERIA DE SHOWS & EVENTOS (LOTES)
// CRUD Completo com Express + Supabase
// ============================================================================

const express = require('express');
const cors = require('cors');
const supabase = require('./supabaseClient');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ----------------------------------------------------------------------------
// [R] READ - Listar todos os eventos cadastrados
// ----------------------------------------------------------------------------
app.get('/api/eventos', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('eventos')
      .select('*')
      .order('id', { ascending: true });

    if (error) return res.status(400).json({ erro: error.message });

    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ erro: 'Falha interna ao buscar eventos.' });
  }
});

// ----------------------------------------------------------------------------
// [C] CREATE - Cadastrar um novo evento
// ----------------------------------------------------------------------------
app.post('/api/eventos', async (req, res) => {
  try {
    const { banda, local, preco_lote, lote_atual } = req.body;

    if (!banda || !local || preco_lote === undefined) {
      return res.status(400).json({
        erro: 'Campos obrigatórios: banda, local e preco_lote.'
      });
    }

    const { data, error } = await supabase
      .from('eventos')
      .insert([{
        banda,
        local,
        preco_lote,
        lote_atual: lote_atual !== undefined ? lote_atual : 1
      }])
      .select();

    if (error) return res.status(400).json({ erro: error.message });

    return res.status(201).json({
      mensagem: 'Evento cadastrado com sucesso!',
      evento: data[0]
    });
  } catch (err) {
    return res.status(500).json({ erro: 'Falha interna ao criar evento.' });
  }
});

// ----------------------------------------------------------------------------
// [U] UPDATE TOTAL (PUT) - Substitui todos os dados do evento pelo ID
// ----------------------------------------------------------------------------
app.put('/api/eventos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { banda, local, preco_lote, lote_atual } = req.body;

    if (isNaN(Number(id))) {
      return res.status(400).json({ erro: 'O ID informado na URL deve ser numérico.' });
    }
    if (!banda || !local || preco_lote === undefined || lote_atual === undefined) {
      return res.status(400).json({
        erro: 'No método PUT, envie todos os campos: banda, local, preco_lote e lote_atual.'
      });
    }

    const { data, error } = await supabase
      .from('eventos')
      .update({ banda, local, preco_lote, lote_atual })
      .eq('id', id)
      .select();

    if (error) return res.status(400).json({ erro: error.message });

    if (data.length === 0) {
      return res.status(404).json({
        erro: `Evento com ID ${id} não encontrado para atualização!`
      });
    }

    return res.status(200).json({
      mensagem: 'Evento atualizado por completo (PUT)!',
      evento: data[0]
    });
  } catch (err) {
    return res.status(500).json({ erro: 'Erro interno no servidor.' });
  }
});

// ----------------------------------------------------------------------------
// [U] UPDATE PARCIAL (PATCH) - Virada de Lote e Preço
// ----------------------------------------------------------------------------
app.patch('/api/eventos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const camposParaAtualizar = req.body;

    if (isNaN(Number(id))) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }
    if (!camposParaAtualizar || Object.keys(camposParaAtualizar).length === 0) {
      return res.status(400).json({ erro: 'Envie ao menos um campo no corpo da requisição.' });
    }

    const { data, error } = await supabase
      .from('eventos')
      .update(camposParaAtualizar)
      .eq('id', id)
      .select();

    if (error) return res.status(400).json({ erro: error.message });

    if (data.length === 0) {
      return res.status(404).json({ erro: `Evento ID ${id} não encontrado.` });
    }

    return res.status(200).json({
      mensagem: 'Virada de lote/atualização realizada com sucesso (PATCH)!',
      evento: data[0]
    });
  } catch (err) {
    return res.status(500).json({ erro: 'Erro interno no servidor.' });
  }
});

// ----------------------------------------------------------------------------
// [D] DELETE CIRÚRGICO - Excluir evento cancelado pela produtora
// ----------------------------------------------------------------------------
app.delete('/api/eventos/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (isNaN(Number(id))) {
      return res.status(400).json({ erro: 'O ID deve ser um número válido.' });
    }

    const { data, error } = await supabase
      .from('eventos')
      .delete()
      .eq('id', id)
      .select();

    if (error) return res.status(400).json({ erro: error.message });

    if (data.length === 0) {
      return res.status(404).json({
        erro: `Evento com ID ${id} não encontrado para exclusão!`
      });
    }

    return res.status(200).json({
      mensagem: 'Evento cancelado excluído permanentemente com sucesso!',
      evento_apagado: data[0]
    });
  } catch (err) {
    return res.status(500).json({ erro: 'Falha interna ao excluir evento.' });
  }
});

// ----------------------------------------------------------------------------
// [D-SOFT] BÔNUS ARQUITETURAL: SOFT DELETE (Arquivar evento)
// ----------------------------------------------------------------------------
app.patch('/api/eventos/:id/desativar', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('eventos')
      .update({ ativo: false })
      .eq('id', id)
      .select();

    if (error) return res.status(400).json({ erro: error.message });
    if (data.length === 0) return res.status(404).json({ erro: 'Evento não encontrado.' });

    return res.status(200).json({
      mensagem: 'Evento arquivado (Soft Delete) com sucesso!',
      evento: data[0]
    });
  } catch (err) {
    return res.status(500).json({ erro: 'Erro interno no Soft Delete.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor da Bilheteria rodando em http://localhost:${PORT}`);
});