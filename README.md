Портфолио проектовЛабораторная работа №8. Итоговый мини-проект.

Вариант 17 — Портфолио проектов.

Описание
Веб-приложение для управления портфолио проектов студента. Позволяет добавлять, просматривать, редактировать и удалять проекты, а также искать и фильтровать их по технологиям.Возможности
CRUD проектов (создание, чтение, обновление, удаление)
Поиск по названию проекта
Фильтрация по стеку технологий
Сортировка по дате (новые сверху)
Переключение вида: сетка / список
Адаптивный интерфейс
Модальное окно для добавления и редактирования

Технологии
Backend: Node.js, Express, SQLite
Frontend: HTML, CSS, JavaScript

Установка и запуск
Установите зависимости:
npm install
Запустите сервер:
npm start
Откройте в браузере:
http://localhost:3000
API
GET /api/projects Получить все проекты
GET /api/projects?search=... Поиск по названию
GET /api/projects?tech=... Фильтр по технологии
GET /api/projects/technologies Список всех технологий
GET /api/projects/:id Получить один проект
POST /api/projects Создать проект
PUT /api/projects/:id Обновить проект
DELETE /api/projects/:id Удалить проект

Пример тела запроса (POST / PUT):
{
  "title": "Интернет-магазин",
  "description": "Магазин с корзиной и фильтрами",
  "tech_stack": "HTML, CSS, JavaScript",
  "link": "https://example.com",
  "date": "2025-11-15"
}

Схема базы данных
CREATE TABLE projects (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT    NOT NULL,
  description TEXT,
  tech_stack  TEXT    NOT NULL,
  link        TEXT,
  date        TEXT    NOT NULL
);
