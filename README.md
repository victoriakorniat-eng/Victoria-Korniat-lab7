# Сервіс інвентаризації

## Таблиця API

| Метод і шлях | Призначення | Тіло запиту (Content-Type) | Успішна відповідь | Помилки |
|---|---|---|---|---|
| GET /forms/register | форма реєстрації | немає | 200 text/html | |
| GET /forms/search | форма пошуку | немає | 200 text/html | |
| POST /inventory | зареєструвати річ | multipart/form-data: name*, description, photo | 201 application/json + заголовок Location | 400, 413 |
| GET /inventory | перелік усіх речей | немає | 200 application/json (масив) | |
| GET /inventory/{id} | одна річ | немає | 200 application/json | 404 |
| PATCH /inventory/{id} | змінити назву й опис | application/json: name, description | 200 application/json | 400, 404, 415 |
| DELETE /inventory/{id} | видалити річ | немає | 204 без тіла | 404 |
| GET /inventory/{id}/photo | фото речі | немає | 200 image/jpeg, image/png, image/webp, image/gif | 404 |
| PUT /inventory/{id}/photo | замінити фото | multipart/form-data: photo* | 200 application/json | 400, 404, 413 |
| GET /search?id=...&includePhoto=on | пошук за id | параметри в рядку запиту | 200 application/json | 400, 404 |

Будь-який інший метод на цих адресах дає 405 і заголовок Allow.
Невідома адреса дає 404.

## Дані

| Поле | Хто задає | Тип | Обов'язкове |
|---|---|---|---|
| id | сервер | UUID | не передається |
| name | клієнт | рядок до 200 символів | так |
| description | клієнт | рядок | ні |
| photo (у відповіді) | сервер | посилання або null | |
| photo (при завантаженні) | клієнт | файл jpeg, png, webp або gif до 5 МБ | ні |

## Формат помилки

```json
{ "error": { "code": "NOT_FOUND", "message": "Річ не знайдена" } }
```