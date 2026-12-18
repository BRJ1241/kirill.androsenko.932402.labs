Список покупок (Shopping List API)

Лабораторная работа №7 — Работа с базой данных (SQLite) и CRUD-операции  
**Вариант 17** — Тема «Список покупок» (приоритет и статус)

REST API для управления списком покупок.  
Позволяет создавать, читать, обновлять и удалять товары, фильтровать по приоритету и переключать статус «куплен».

### Основные возможности

- Создание товаров с приоритетом (`LOW`, `MEDIUM`, `HIGH`)
- Получение списка с сортировкой: HIGH → MEDIUM → LOW
- Фильтрация по приоритету через query-параметр
- Переключение статуса `purchased`
- Автоматическое обновление поля `updated_at`
- Обработка ошибок (неизвестный приоритет → 400)

## Установка и запуск

1. Установка зависимостей
npm install
2. Запуск сервера
npm start
Сервер будет доступен по адресу:
[localhost](http://localhost:3000/)
API:
[localhost/api/shopping](http://localhost:3000/api/shopping)

API Endpoints
Получить все товары
GET /api/shopping
С фильтром по приоритету:
GET /api/shopping?priority=HIGH
GET /api/shopping?priority=MEDIUM
GET /api/shopping?priority=LOW

Пример ответа:

[
  {
    "id": 1,
    "item_name": "Молоко",
    "priority": "HIGH",
    "purchased": false,
    "created_at": "2026-12-16 11:58:40",
    "updated_at": "2026-12-16 11:58:40"
  }
]

Создать товар
POST /api/shopping
Content-Type: application/json
Тело запроса:

JSON
{
  "item_name": "Молоко",
  "priority": "HIGH"
}
Успешный ответ: 201 Created

Переключить статус «куплен»
PATCH /api/shopping/:id
При вызове:

меняется значение purchased (true ↔ false)
обновляется поле updated_at
Удалить товар
DELETE /api/shopping/:id
Успешный ответ: 204 No Content

Коды ответов
Код	Значение	Когда возникает
200	OK	Успешное получение / обновление
201	Created	Товар успешно создан
204	No Content	Товар успешно удалён
400	Bad Request	Неверный приоритет или некорректные данные
404	Not Found	Товар с указанным id не найден
500	Internal Server Error	Ошибка сервера

Примеры запросов (PowerShell)
PowerShell
# Получить все товары
Invoke-RestMethod http://localhost:3000/api/shopping

# Создать товар
Invoke-RestMethod -Method POST -Uri http://localhost:3000/api/shopping -ContentType "application/json" -Body '{"item_name":"Молоко","priority":"HIGH"}'

# Фильтр по приоритету
Invoke-RestMethod "http://localhost:3000/api/shopping?priority=HIGH"

# Переключить purchased
Invoke-RestMethod -Method PATCH -Uri http://localhost:3000/api/shopping/1

# Удалить товар
Invoke-RestMethod -Method DELETE -Uri http://localhost:3000/api/shopping/1

Используемые технологии
Node.js
Express — веб-фреймворк
SQLite — база данных
