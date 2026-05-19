# MosaicMCP Project Instructions

## Project References

- **JIRA**: <!-- e.g. PROD-1234 -->
- **Confluence PRD**: <!-- link to PRD -->
- **Codex**: <!-- orderful-codex project name -->
- **Slack Channel**: <!-- #channel-name -->

## Zod Schemas

When asked to "refresh the zod files", "refresh the schemas", "sync the schemas", or similar:

Run the sync script:
```bash
./scripts/sync-zod-schemas.sh
```

This pulls the latest Zod schema files from `Orderful/orderful-workspace` (dev branch) into the local `zod/` directory.

## API Coverage

`server.js` covers every `External + Stable` endpoint published at https://docs.orderful.com/reference.
Source-of-truth controllers live in `~/dev/orderful/orderful-workspace/apps/platform-api/src/modules/`:

- `transaction/controllers/transaction-v3.controller.ts` — most `/v3/transactions/*` endpoints
- `compositeTransaction/controllers/compositeTransaction.controller.ts` — unversioned `/transactions` composite endpoints (list / get by EDI id / get by composite UUID / errors)
- `transaction/controllers/conversion.controller.ts` — `POST /v3/convert`
- `label/controllers/label.controller.ts` — `POST /v3/labels`
- `identity/controllers/organization-v3.controller.ts` — `GET /v3/organizations/me`
- `relationship/relationship.controller.ts` — `GET /v3/relationships`
- `inbox/inbox.controller.ts` — `GET /inboxes/{inboxId}/transactions`

When platform-api adds a new `@ApiTags(OpenApiTags.External, OpenApiTags.Stable)` endpoint, add a matching tool here.

### Tool-to-endpoint map (Composite Transactions, unversioned)

| Tool | Method | Path |
|---|---|---|
| `list_transactions` | GET | `/transactions` |
| `get_transaction` | GET | `/transactions/{ediTransactionId}` (numeric) |
| `get_composite_transaction` | GET | `/transactions/{compositeTransactionId}` (UUID) |
| `get_transaction_errors` | GET | `/transactions/{compositeTransactionId}/errors` |

Note: these are tagged `OpenApiTags.Transaction` only (not `External + Stable`) but are exposed via the public unversioned `/transactions` routes.

**Auth caveat:** these endpoints are decorated `@Authorize(AuthUserType.WEB_ANY)` and use `context.actingOrgId` — calls authenticated only via `orderful-api-key` return **403** (`authorizationError`). They need a web-session bearer token with an acting-org context to work. Prefer the v3 equivalents (`list_transactions_v3`, `get_transaction_v3`) when calling from API-key contexts.

### Tool-to-endpoint map (V3)

| Tool | Method | Path |
|---|---|---|
| `list_transactions_v3` | GET | `/v3/transactions` |
| `get_transaction_v3` | GET | `/v3/transactions/{id}` |
| `get_transaction_message_v3` | GET | `/v3/transactions/{id}/message` |
| `create_transaction_v3` | POST | `/v3/transactions` (TEST only) |
| `create_transaction_raw_v3` | POST | `/v3/transactions/raw` (TEST only) |
| `confirm_delivery_v3` | POST | `/v3/transactions/confirm-delivery` |
| `get_transaction_acknowledgment_v3` | GET | `/v3/transactions/{id}/acknowledgment` |
| `set_transaction_acknowledgment_v3` | POST | `/v3/transactions/{id}/acknowledgment` |
| `convert_data` | POST | `/v3/convert` |
| `generate_label` | POST | `/v3/labels` |

### Gotchas

- `createdAt` on `list_transactions_v3` uses interval notation `[startISO,endISO)` — not `start/end`. See `modules/global/dto/dateRange.dto.ts`.
- Array query params (e.g. `transactionType`, `stream`, `senderIsaId`) are repeated, not comma-separated.
- `prevCursor`/`nextCursor` are pre-encoded by the server; pass through verbatim.
- TEST-stream safety is enforced **client-side** in `server.js` for `create_*` tools. The API itself would accept LIVE.
