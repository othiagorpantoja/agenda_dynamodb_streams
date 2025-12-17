# Arquitetura (#Architect)

- Camadas: Controller → Service → Repository → AWS SDK
- Tabela DynamoDB: `pk` (HASH), `sk` (RANGE)
- GSI `gsi1`: `status` (HASH), `createdAt` (RANGE)
- TTL: atributo `ttl` em epoch seconds
- Streams: `NEW_AND_OLD_IMAGES` → Lambda → EventBridge
- DLQ: SQS configurado via `dead_letter_config` da Lambda
- Documentação: Swagger em `/docs`
- IaC: Terraform em `infra/`
- CI/CD: GitHub Actions `ci.yml` e `cd.yml`

## Fluxos

- CRUD grava itens na tabela
- Atualizações geram registros no Stream
- Lambda publica `AgendaChange` no EventBridge
- Falhas vão para DLQ

## Decisões

- Não há transações complexas; consistência eventual é suficiente para a Agenda.
- GSI por `status` atende à principal consulta de listagem.
- TTL permite limpeza automática de itens vencidos sem processos externos.
- DLQ isola falhas para reprocessamento e observabilidade.

## Escalabilidade

- DynamoDB com `PAY_PER_REQUEST` escala conforme tráfego.
- Lambda com event source mapping consome Streams com `batch_size=10` (ajustável).
- EventBridge desacopla produtores e consumidores de eventos.
