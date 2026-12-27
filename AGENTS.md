## DeepSeek Harness plugin development

Before changing plugin code, read https://dsh.pub/develop-plugin.md completely. Follow the pinned
runtime contract and verification boundaries there; this repository's own security, testing, and
release rules remain authoritative.

Target track: **Host + Web UI** (Host owns ledger/probes; Web client owns Plugins page + composer dock strip).

Compatible engines: `dsh ^0.3.0-rc.2 || ^0.4.0-rc.1` (verified against `0.4.0-rc.1`, earlier `0.3.0-rc.5`; volatile Config forms, `configForms`, `plugins.bundle.config` / `plugins.row.config`, `conversation.composer.dock`); Node `^24.22.3 || >=26.13.1` for CLI and development.
