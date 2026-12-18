const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, 'shopping.db'));
db.pragma('foreign_keys = ON');
db.exec(`
  CREATE TABLE IF NOT EXISTS shopping_items (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    item_name   TEXT    NOT NULL,
    priority    TEXT    NOT NULL CHECK(priority IN ('LOW', 'MEDIUM', 'HIGH')),
    purchased   INTEGER NOT NULL DEFAULT 0,   -- 0 = false, 1 = true
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );
`);
function getAllItems(priority = null)
{
    let sql = `SELECT id, item_name, priority, purchased, created_at, updated_at FROM shopping_items`;
    const params = [];
    if (priority)
    {
        sql += ` WHERE priority = ?`;
        params.push(priority);
    }
    sql += `
    ORDER BY
      CASE priority
        WHEN 'HIGH'   THEN 1
        WHEN 'MEDIUM' THEN 2
        WHEN 'LOW'    THEN 3
      END,
      id
  `;
    return db.prepare(sql).all(...params);
}

function createItem(item_name, priority)
{
    const stmt = db.prepare(`INSERT INTO shopping_items (item_name, priority)VALUES (?, ?)`);
    const info = stmt.run(item_name, priority);
    return getItemById(info.lastInsertRowid);
}

function getItemById(id)
{
    return db.prepare(`SELECT id, item_name, priority, purchased, created_at, updated_atFROM shopping_itemsWHERE id = ?`).get(id);
}

function togglePurchased(id)
{
    const item = getItemById(id);
    if (!item) return null;
    const newValue = item.purchased ? 0 : 1;
    db.prepare(`UPDATE shopping_items SET purchased = ?,updated_at = datetime('now') WHERE id = ?`).run(newValue, id);
    return getItemById(id);
}

function deleteItem(id)
{
    const info = db.prepare(`DELETE FROM shopping_items WHERE id = ?`).run(id);
    return info.changes > 0; 
}

module.exports =
{
    getAllItems,
    createItem,
    getItemById,
    togglePurchased,
    deleteItem
};
