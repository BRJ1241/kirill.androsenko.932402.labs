const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, 'portfolio.db'));
db.pragma('foreign_keys = ON');
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT    NOT NULL,
    description TEXT,
    tech_stack  TEXT    NOT NULL,
    link        TEXT,
    date        TEXT    NOT NULL
  );
`);

function getAllProjects(search = null, tech = null) {
    let sql = `
    SELECT id, title, description, tech_stack, link, date
    FROM projects
    WHERE 1=1
  `;
    const params = [];

    if (search)
    {
        sql += ` AND title LIKE ?`;
        params.push(`%${search}%`);
    }

    if (tech)
    {
        sql += ` AND tech_stack LIKE ?`;
        params.push(`%${tech}%`);
    }

    sql += ` ORDER BY date DESC, id DESC`;

    return db.prepare(sql).all(...params);
}

function getProjectById(id) {
    return db.prepare(`
    SELECT id, title, description, tech_stack, link, date
    FROM projects
    WHERE id = ?
  `).get(id);
}

function createProject({ title, description, tech_stack, link, date }) {
    const stmt = db.prepare(`
    INSERT INTO projects (title, description, tech_stack, link, date)
    VALUES (?, ?, ?, ?, ?)
  `);

    const info = stmt.run(
        title,
        description || null,
        tech_stack,
        link || null,
        date
    );

    return getProjectById(info.lastInsertRowid);
}

function updateProject(id, { title, description, tech_stack, link, date }) {
    const stmt = db.prepare(`
    UPDATE projects
    SET title = ?,
        description = ?,
        tech_stack = ?,
        link = ?,
        date = ?
    WHERE id = ?
  `);

    const info = stmt.run(
        title,
        description || null,
        tech_stack,
        link || null,
        date,
        id
    );

    if (info.changes === 0) return null;
    return getProjectById(id);
}

function deleteProject(id) {
    const info = db.prepare(`DELETE FROM projects WHERE id = ?`).run(id);
    return info.changes > 0;
}

function getAllTechnologies() {
    const rows = db.prepare(`SELECT tech_stack FROM projects`).all();
    const techs = new Set();

    rows.forEach(row => {
        row.tech_stack.split(',')
            .map(t => t.trim())
            .filter(Boolean)
            .forEach(t => techs.add(t));
    });

    return [...techs].sort();
}

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
    getAllTechnologies
};