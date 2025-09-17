FROM python:3.11-slim
WORKDIR /app
# Dépendances
RUN pip install --no-cache-dir fastapi uvicorn sqlalchemy
# (optionnel) si tu veux copier le code au build:
# COPY . .
# CMD par défaut (overridé par compose)
CMD ["uvicorn","main:app","--host","0.0.0.0","--port","8000","--reload"]
