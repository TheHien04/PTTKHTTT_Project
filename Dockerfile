FROM node:26.14.0-alpine AS frontend-build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci
COPY scripts/prototype/ ./scripts/prototype/
COPY prototype/ ./prototype/
RUN npm run build

FROM python:3.15.3-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    ACCI_HOST=0.0.0.0 \
    ACCI_PORT=8000 \
    ACCI_WEB_ROOT=/app/web

WORKDIR /app

COPY backend/*.py backend/seed_state.json /app/backend/
COPY --from=frontend-build /app/dist/web/ /app/web/

RUN mkdir -p /app/backend/data \
    && chown -R 10001:10001 /app

USER 10001:10001
EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health', timeout=2)"

CMD ["python", "backend/server.py"]
