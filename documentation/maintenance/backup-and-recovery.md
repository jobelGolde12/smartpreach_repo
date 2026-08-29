# Backup and Recovery

**Status:** Active  
**Last Reviewed:** 2026-08-29  

- **Turso:** Use provider backups/snapshots per Turso docs.  
- **Local `file:local.db`:** Copy file when app idle; note `-wal`/`-shm` files.  
- Favorites and search_logs are the primary durable user-generated data.

No automated backup script in repo.
