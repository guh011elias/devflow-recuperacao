const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/projetos', (req, res) => {
    db.query('SELECT * FROM projetos', (err, results) => {
        if (err) {
            return res.status(500).json({ erro: 'Erro ao buscar projetos.' });
        }
        res.status(200).json(results);
    });
});

app.post('/projetos', (req, res) => {
    const { codigo, titulo, descricao, orcamento, chave_acesso } = req.body;
    const query = 'INSERT INTO projetos (codigo, titulo, descricao, orcamento, chave_acesso) VALUES (?, ?, ?, ?, ?)';
    
    db.query(query, [codigo, titulo, descricao, orcamento, chave_acesso], (err, results) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ erro: 'Este código de projeto já está em uso.' });
            }
            return res.status(500).json({ erro: 'Erro ao salvar projeto.' });
        }
        res.status(201).json({ mensagem: 'Projeto cadastrado com sucesso!', id: results.insertId });
    });
});

app.put('/projetos/:id', (req, res) => {
    const { id } = req.params;
    const { codigo, titulo, descricao, orcamento, chave_acesso } = req.body;
    
    const query = 'UPDATE projetos SET codigo = ?, titulo = ?, descricao = ?, orcamento = ?, chave_acesso = ? WHERE id = ?';
    
    db.query(query, [codigo, titulo, descricao, orcamento, chave_acesso, id], (err, results) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ erro: 'Já existe outro projeto com este código.' });
            }
            return res.status(500).json({ erro: 'Erro ao atualizar projeto.' });
        }
        res.status(200).json({ mensagem: 'Projeto atualizado com sucesso!' });
    });
});

app.delete('/projetos/:id', (req, res) => {
    const { id } = req.params;
    
    db.query('DELETE FROM projetos WHERE id = ?', [id], (err, results) => {
        if (err) {
            return res.status(500).json({ erro: 'Erro ao excluir projeto.' });
        }
        res.status(200).json({ mensagem: 'Projeto excluído com sucesso!' });
    });
});

app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000...');
});