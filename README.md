# nouvidades

Implementação do https://tabnews.com.br utilizando IA

## Banco de dados (Postgres via Podman)

```bash
podman compose --env-file .env.development up -d # ou: podman-compose up -d
```

Sem provedor de compose instalado, é possível subir com `podman run` direto:

```bash
set -a; source .env.development; set +a
podman run -d --name nouvidades-db \
  -e POSTGRES_USER -e POSTGRES_PASSWORD -e POSTGRES_DB \
  -p "$POSTGRES_PORT:5432" \
  -v nouvidades_postgres_data:/var/lib/postgresql \
  docker.io/library/postgres:19
```

## Testes

```bash
podman compose --env-file .env.development up -d # banco de dados
npm test # build + testes e2e (usam o servidor real e o banco de dados real)
```
