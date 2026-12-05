# Event Taxonomy

| Event Key                | Source            | Description                                  | Properties                 |
| ------------------------ | ----------------- | -------------------------------------------- | -------------------------- |
| `verse_displayed`        | Server            | Verse saved/displayed                        | `reference`, `translation` |
| `search_performed`       | Server            | Search executed                              | `query`, `result_count`    |
| `search_failed`          | Client            | Search returned error/no results             | `query`, `error_type`    |
| `favorite_toggled`       | Server            | Favorite added or removed                    | `reference`, `action`      |
| `favorite_added`         | Server            | Verse added to favorites                     | `reference`                |
| `favorite_removed`       | Server            | Verse removed from favorites                | `reference`                |
| `collection_created`     | Server            | New collection created                       | `collection_name`          |
| `collection_deleted`     | Server            | Collection deleted                           | `collection_id`            |
| `playlist_created`       | Server            | New playlist created                         | `playlist_title`           |
| `playlist_item_added`    | Server            | Verse added to playlist                      | `playlist_id`, `reference` |
| `sync_session_created`   | Server            | Presentation sync session started            | `session_id`               |
| `sync_session_updated`   | Server            | Sync session state updated                   | `session_id`, `reference`  |
| `feature_viewed`         | Client            | User navigated to feature page               | `feature`                  |
| `settings_changed`       | Client            | User changed preference                      | `setting`, `value`         |
| `offline_download_started` | Client         | Offline Bible download initiated             | `translation`              |
| `offline_download_completed` | Client        | Offline Bible download completed             | `translation`, `count`     |

## Privacy Rules
- No user identifiers, session cookies, or tracking across domains
- No collection of passwords, tokens, or personal messages
- Events contain only verse references (public data), search queries (user input), and action categories
