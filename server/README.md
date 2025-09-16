## 🤖 Robot Server (FastAPI + SQLite)

This project is a simple backend in python for managing and controlling robots.  
It is built with **FastAPI**, **SQLAlchemy**, and **SQLite**.  
On startup, the database is reset and seeded with dummy robots.  

---

## 📦 Installation

Install dependencies:

```bash
pip install fastapi uvicorn sqlalchemy
````

---

## 🚀 Running the server

From the server root, run:

```bash
uvicorn main:app --reload
```

* Server will start at: **[http://127.0.0.1:8000/](http://127.0.0.1:8000/)**
* Interactive API docs (Swagger): **[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)**

---

## 🛠 Development Notes

* The SQLite database file `robotdb.db` is **deleted at each startup** → fresh DB every run.
* Dummy robots are inserted at startup in `db_seed.py`.
