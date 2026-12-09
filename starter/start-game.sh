#!/usr/bin/env bash
set -euo pipefail
mkdir -p conf/import
{
    for service in login_server char_server map_server ipban_db log_db; do
        printf '%s_ip: 127.0.0.1\n%s_id: ragnarok\n%s_pw: %s\n' \
            "$service" "$service" "$service" "$REDRO_DB_PASSWORD"
    done
} > conf/import/inter_conf.txt
printf 'new_account: yes\n' > conf/import/login_conf.txt
printf 'userid: s1\npasswd: %s\nlogin_ip: 127.0.0.1\nchar_ip: 127.0.0.1\n' \
    "$REDRO_INTERSERVER_PASSWORD" > conf/import/char_conf.txt
printf 'userid: s1\npasswd: %s\nchar_ip: 127.0.0.1\nmap_ip: 127.0.0.1\n' \
    "$REDRO_INTERSERVER_PASSWORD" > conf/import/map_conf.txt
exec "./$1-server"
