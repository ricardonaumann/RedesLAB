#!/bin/sh
set -eu
cd "$(dirname "$0")"

if [ ! -e .env ]; then
    umask 077
    db_secret=$(openssl rand -hex 24)
    admin_secret=$(openssl rand -hex 24)
    # Evita substituir uma configuração criada por outra execução.
    (set -C
     printf 'DB_SECRET=%s\nADMIN_SECRET=%s\n' "$db_secret" "$admin_secret" > .env)
    unset db_secret admin_secret
fi
exec docker compose up -d --build
