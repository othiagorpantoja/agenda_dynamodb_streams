# API (OpenAPI/Swagger)

## Autenticação

- Não requer autenticação por padrão (pode ser adicionada conforme necessidade).

## Recursos

### Criar agenda

- `POST /agenda`
- Body (JSON):
```json
{
  "title": "Consulta médica",
  "description": "Retorno",
  "status": "scheduled",
  "scheduledAt": "2025-12-01T14:00:00.000Z",
  "ttl": 1733059200
}
```
- 201 Created
```json
{
  "id": "uuid",
  "title": "Consulta médica",
  "description": "Retorno",
  "status": "scheduled",
  "scheduledAt": "2025-12-01T14:00:00.000Z",
  "createdAt": "2025-11-21T12:00:00.000Z",
  "updatedAt": "2025-11-21T12:00:00.000Z",
  "ttl": 1733059200
}
```

Exemplo (via Swagger recomendado). Em CLI Windows, use Swagger para evitar problemas de quoting.

### Atualizar agenda

- `PATCH /agenda/:id`
- Body (JSON): qualquer combinação parcial dos campos acima.
- 200 OK: objeto atualizado.

Exemplo Body:
```json
{
  "title": "Consulta atualizada",
  "status": "done"
}
```

### Buscar por id

- `GET /agenda/:id`
- 200 OK: objeto.
- 404 Not Found se não existir.

Exemplo retorno:
```json
{
  "id": "uuid",
  "title": "Consulta médica",
  "status": "scheduled",
  "scheduledAt": "2025-12-01T14:00:00.000Z",
  "createdAt": "2025-11-21T12:00:00.000Z",
  "updatedAt": "2025-11-21T12:00:00.000Z"
}
```

### Listar

- `GET /agenda?status=scheduled|done|canceled`
- Sem `status`: lista todos.
- Com `status`: consulta pela GSI.
- 200 OK: array de objetos.

Exemplo retorno:
```json
[
  {
    "id": "uuid1",
    "title": "Consulta",
    "status": "scheduled",
    "scheduledAt": "2025-12-01T14:00:00.000Z"
  }
]
```

### Remover

- `DELETE /agenda/:id`
- 200 OK: `{ "deleted": true }`

Exemplo retorno:
```json
{ "deleted": true }
```

## Validações

- `title`: string obrigatória.
- `status`: string obrigatória `scheduled|done|canceled`.
- `scheduledAt`: ISO8601 obrigatório.
- `ttl`: inteiro opcional (epoch seconds).

Observações:
- `scheduledAt` deve ser ISO8601, ex.: `2025-12-01T14:00:00.000Z`.
- `status` deve ser um dos: `scheduled`, `done`, `canceled`.

## Modelo de erro

```json
{
  "statusCode": 400,
  "message": ["campo X é obrigatório"],
  "error": "Bad Request"
}
```

Outros erros:
- 404 para recurso inexistente.
- 500 para falhas internas.

## Esquema DynamoDB

- Tabela: `agenda`.
- Atributos: `pk` (S), `sk` (S), `id` (S), `title` (S), `description` (S?), `status` (S), `scheduledAt` (S), `createdAt` (S), `updatedAt` (S), `ttl` (N?).
- GSI `gsi1`: `status` (HASH) + `createdAt` (RANGE).
- TTL: `ttl`.

Notas:
- GSI `gsi1` otimiza listagens por `status` e ordena por `createdAt`.
- `pk=agenda#<id>`, `sk=v#current` como chave do registro atual.

## Eventos (EventBridge)

- Source: `agenda.stream`.
- DetailType: `AgendaChange`.
- Detail: JSON com `newImage`, `oldImage` e `eventName` do Stream.

Exemplo `Detail`:
```json
{
  "newImage": { "id": { "S": "uuid" }, "status": { "S": "scheduled" } },
  "oldImage": null,
  "eventName": "INSERT"
}
```
