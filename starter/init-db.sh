case "$REDRO_INTERSERVER_PASSWORD" in
    ""|*[!0-9a-f]*) echo 'Invalid inter-server password; run bash start.sh.' >&2; return 1 ;;
esac
docker_process_sql --database=ragnarok <<SQL
UPDATE login SET user_pass = '$REDRO_INTERSERVER_PASSWORD' WHERE account_id = 1 AND sex = 'S';
SQL
