const express = require('express');
const path = require('path');
const db = require('./db');
const app = express();
const PORT = 3000;
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/projects', (req, res) => {
    try {
        const { search, tech } = req.query;
        const projects = db.getAllProjects(search || null, tech || null);
        res.json(projects);
    } catch (err) {
        res.status(500).json({ error: 'Ошибка сервера', details: err.message });
    }
});

app.get('/api/projects/technologies', (req, res) => {
    try {
        const techs = db.getAllTechnologies();
        res.json(techs);
    } catch (err) {
        res.status(500).json({ error: 'Ошибка сервера', details: err.message });
    }
});

app.get('/api/projects/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
        return res.status(400).json({ error: 'Некорректный id' });
    }

    try {
        const project = db.getProjectById(id);
        if (!project) {
            return res.status(404).json({ error: 'Проект не найден' });
        }
        res.json(project);
    } catch (err) {
        res.status(500).json({ error: 'Ошибка сервера', details: err.message });
    }
});

app.post('/api/projects', (req, res) => {
    const { title, description, tech_stack, link, date } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({ error: 'Поле title обязательно' });
    }
    if (!tech_stack || !tech_stack.trim()) {
        return res.status(400).json({ error: 'Поле tech_stack обязательно' });
    }
    if (!date) {
        return res.status(400).json({ error: 'Поле date обязательно' });
    }

    try {
        const newProject = db.createProject({
            title: title.trim(),
            description: description?.trim() || null,
            tech_stack: tech_stack.trim(),
            link: link?.trim() || null,
            date
        });
        res.status(201).json(newProject);
    } catch (err) {
        res.status(500).json({ error: 'Ошибка сервера', details: err.message });
    }
});

app.put('/api/projects/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
        return res.status(400).json({ error: 'Некорректный id' });
    }

    const { title, description, tech_stack, link, date } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({ error: 'Поле title обязательно' });
    }
    if (!tech_stack || !tech_stack.trim()) {
        return res.status(400).json({ error: 'Поле tech_stack обязательно' });
    }
    if (!date) {
        return res.status(400).json({ error: 'Поле date обязательно' });
    }

    try {
        const updated = db.updateProject(id, {
            title: title.trim(),
            description: description?.trim() || null,
            tech_stack: tech_stack.trim(),
            link: link?.trim() || null,
            date
        });

        if (!updated) {
            return res.status(404).json({ error: 'Проект не найден' });
        }
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: 'Ошибка сервера', details: err.message });
    }
});

app.delete('/api/projects/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
        return res.status(400).json({ error: 'Некорректный id' });
    }

    try {
        const deleted = db.deleteProject(id);
        if (!deleted) {
            return res.status(404).json({ error: 'Проект не найден' });
        }
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ error: 'Ошибка сервера', details: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
    console.log(`API:           http://localhost:${PORT}/api/projects`);
});