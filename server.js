const express = require('express');
const db = require('./db');
const app = express();
const PORT = 3000;
app.use(express.json());
app.get('/api/shopping', (req, res) => {
    const { priority } = req.query;
    if (priority && !['LOW', 'MEDIUM', 'HIGH'].includes(priority)) {
        return res.status(400).json({
            error: 'Неизвестный приоритет. Допустимые значения: LOW, MEDIUM, HIGH'
        });
    }

    try
    {
        const items = db.getAllItems(priority || null);
        const result = items.map(item => ({
            ...item,
            purchased: Boolean(item.purchased)
        }));
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: 'Ошибка сервера', details: err.message });
    }
});

app.post('/api/shopping', (req, res) => {
    const { item_name, priority } = req.body;

    if (!item_name || typeof item_name !== 'string' || !item_name.trim()) {
        return res.status(400).json({ error: 'Поле item_name обязательно' });
    }

    if (!priority || !['LOW', 'MEDIUM', 'HIGH'].includes(priority)) {
        return res.status(400).json({
            error: 'Неизвестный приоритет. Допустимые значения: LOW, MEDIUM, HIGH'
        });
    }

    try {
        const newItem = db.createItem(item_name.trim(), priority);
        res.status(201).json({
            ...newItem,
            purchased: Boolean(newItem.purchased)
        });
    } catch (err) {
        res.status(500).json({ error: 'Ошибка сервера', details: err.message });
    }
});

app.patch('/api/shopping/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
        return res.status(400).json({ error: 'Некорректный id' });
    }

    try {
        const updated = db.togglePurchased(id);
        if (!updated) {
            return res.status(404).json({ error: 'Товар не найден' });
        }
        res.json({
            ...updated,
            purchased: Boolean(updated.purchased)
        });
    } catch (err) {
        res.status(500).json({ error: 'Ошибка сервера', details: err.message });
    }
});

app.delete('/api/shopping/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
        return res.status(400).json({ error: 'Некорректный id' });
    }

    try {
        const deleted = db.deleteItem(id);
        if (!deleted) {
            return res.status(404).json({ error: 'Товар не найден' });
        }
        res.status(204).send(); 
    } catch (err) {
        res.status(500).json({ error: 'Ошибка сервера', details: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
    console.log(`API: http://localhost:${PORT}/api/shopping`);
});