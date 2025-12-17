# Agenda DynamoDB Streams

- API de Agenda baseada em NestJS com DynamoDB, Streams, EventBridge e SQS DLQ.
- Infraestrutura declarativa via Terraform e pipelines de CI/CD com GitHub Actions.
- Documentação OpenAPI disponível em `http://localhost:3000/docs`.

## Para que serve

- Gerenciar itens de agenda (compromissos) com operações de CRUD.
- Consultar por status usando GSI (`status`/`createdAt`) e expirar itens com TTL.
- Emitir eventos de mudanças (create/update/delete) via DynamoDB Streams para EventBridge.
- Garantir resiliência com Dead Letter Queue em SQS para falhas na Lambda de processamento.

## Tecnologias

- NestJS, TypeScript, Swagger (OpenAPI).
- AWS DynamoDB (GSI, TTL, Streams), AWS Lambda, Amazon EventBridge, Amazon SQS.
- Terraform (IaC), GitHub Actions (CI/CD), Docker e docker-compose.

## Linguagem de desenvolvimento

- TypeScript (Node.js 20), padrão arquitetural `#Architect` com camadas Controller → Service → Repository.

## Arquitetura

- Tabela DynamoDB com `pk` (HASH) e `sk` (RANGE).
- GSI `gsi1`: `status` (HASH) e `createdAt` (RANGE).
- TTL: atributo `ttl` (epoch seconds) para expiração automática.
- Streams configuradas como `NEW_AND_OLD_IMAGES` para emitir eventos.
- Lambda `agenda-stream-processor` publica eventos no EventBridge (`DetailType: AgendaChange`).
- DLQ em SQS conectada à Lambda para falhas de processamento.
- API documentada via Swagger, validação com Class-Validator.

## Tipo de integrações

- Produção de eventos de mudanças para um Event Bus do EventBridge.
- Consumo de Streams de DynamoDB por Lambda.
- Enfileiramento de falhas para SQS DLQ.
- Execução local integrada com DynamoDB Local e LocalStack.

## Setup rápido

- `npm install`
- `npm run build`
- `docker-compose up -d`
- Abrir `http://localhost:3000/docs`

## Passo a passo da configuração do ambiente

- Pré-requisitos:
  - Node.js `>=20`
  - Docker Desktop (para DynamoDB Local/LocalStack)
  - AWS CLI (para validações e credenciais)
  - Terraform `>=1.6`
- Configurar variáveis da API:
  - `AWS_REGION`: ex. `us-east-1`
  - `DYNAMODB_TABLE`: ex. `agenda`
  - `EVENT_BUS_NAME`: ex. `agenda-bus`
  - `AWS_DYNAMODB_ENDPOINT`: ex. `http://dynamodb:8000` (somente desenvolvimento local)
  - `USE_IN_MEMORY`: `true` para rodar a API sem persistência (dev rápido)
- Desenvolver sem persistência (modo memória):
  - `USE_IN_MEMORY=true npm start`
- Desenvolver com DynamoDB Local:
  - `docker-compose up -d`
  - `AWS_REGION=us-east-1 DYNAMODB_TABLE=agenda AWS_DYNAMODB_ENDPOINT=http://dynamodb:8000 npm start`
- Provisionar na AWS (produção):
  - `cd stream-processor && npm install && npm run build && cd ..`
  - `cd infra && terraform init && terraform apply -auto-approve`
  - Reiniciar API sem `USE_IN_MEMORY` e sem `AWS_DYNAMODB_ENDPOINT`

## CI/CD — configuração detalhada

- CI (`.github/workflows/ci.yml`):
  - Instala dependências, roda `npm run typecheck`, `npm test -- --ci`, `npm run build`, e build de Docker
- CD (`.github/workflows/cd.yml`):
  - Configura OIDC e assume role (`AWS_OIDC_ROLE_ARN`)
  - Build/push da imagem para ECR (`AWS_ACCOUNT_ID`/`AWS_REGION`/`ECR_REPO`)
  - Executa `terraform apply` em `infra/`
- Segredos necessários (GitHub Actions → Secrets):
  - `AWS_REGION`, `AWS_ACCOUNT_ID`, `ECR_REPO`, `AWS_OIDC_ROLE_ARN`
- Versionamento:
  - Disparo da CD por tags `vX.Y.Z`
  - Imagem Docker versionada com a tag

## Terraform — detalhes operacionais

- Diretório: `infra/`
- Comandos:
  - `terraform init`
  - `terraform plan`
  - `terraform apply -auto-approve`
  - `terraform destroy` (rollback total)
- Artefatos da Lambda:
  - `stream-processor/dist` precisa estar compilado antes do `apply`
  - O `archive_file` gera `infra/artifacts/stream-processor.zip` (garanta que `infra/artifacts` exista)
- Recursos provisionados:
  - DynamoDB com GSI/TTL/Streams
  - Lambda (processador de Streams) e logs
  - EventBridge Bus
  - SQS DLQ
  - IAM Role/Policy da Lambda (refine ARNs em produção)

## Integrações

- EventBridge:
  - Eventos com `Source=agenda.stream`, `DetailType=AgendaChange`
  - `Detail` inclui `newImage`, `oldImage`, `eventName`
  - Crie Rules no Bus para rotear para consumidores
- SQS DLQ:
  - Recebe falhas da Lambda
  - Estratégias: reprocessar movendo mensagens; criar fila de retry
- DynamoDB Streams:
  - `NEW_AND_OLD_IMAGES` para detectar alterações

## Estratégia de testes

- Unitários: `npm test` (service com repositório stub)
- E2E: valida endpoints (Nest Testing + Supertest)
- Typecheck: `npm run typecheck`
- Em memória (`USE_IN_MEMORY=true`) acelera desenvolvimento e testes sem infraestrutura

## Convenções de código e padrões

- Organização por módulos (`src/modules/...`) e camadas
- Nomes descritivos, funções pequenas, sem comentários supérfluos
- Validação de entrada com `class-validator` e DTOs
- Documentação dos endpoints com `@nestjs/swagger`

## Segurança

- Menor privilégio nas policies IAM
- Sem segredos no repositório; usar secrets na pipeline e variáveis de ambiente
- DLQ ativa e com retenção adequada

## Observabilidade e SLOs

- Logs de Lambda (CloudWatch)
- Métricas sugeridas: taxa de sucesso de `PutEvents`, tamanho da DLQ, latência da API
- Alarmes recomendados: mensagens visíveis na DLQ, falhas repetidas de `PutEvents`

## Operação e runbook

- Falhas em publicação de eventos:
  - Checar permissões `events:PutEvents`
  - Analisar logs de Lambda
  - Reprocessar DLQ
- Problemas na API:
  - Conferir variáveis de ambiente e conectividade com DynamoDB
  - Validar GSI criada e TTL habilitado

## FAQ

- Posso listar sem `status`? Sim; usa leitura geral (scan) para simplicidade em dev
- TTL apaga imediatamente? Não; expiração é assíncrona via serviço do DynamoDB
- Dá para adicionar autenticação? Sim; adicionar guard/strategy (ex.: JWT) sem afetar repositórios

## Exemplos de uso

- `POST /agenda` (Swagger): criar com `title`, `status`, `scheduledAt`
- `PATCH /agenda/{id}`: atualizar campos
- `GET /agenda?status=scheduled|done|canceled`: listar por GSI
- `DELETE /agenda/{id}`: remover registro

## Estrutura de diretórios

- `src/`: código-fonte da API NestJS
  - `modules/agenda/`: domínio da Agenda (controller, service, repository, dto, entity)
  - `shared/config/`: serviços de configuração (AWS, DynamoDB, bootstrap)
- `stream-processor/`: Lambda que processa Streams e publica no EventBridge
- `infra/`: Terraform (DynamoDB, Lambda, SQS DLQ, EventBridge, IAM)
- `docs/`: documentação (guia, API, arquitetura)
- `test/`: testes unitários e e2e
- `.github/workflows/`: pipelines de CI e CD

## Convenções de código

- Padrão `#Architect`: Controller → Service → Repository → AWS SDK
- DTOs com `class-validator`/`class-transformer` e documentação com `@nestjs/swagger`
- Sem comentários desnecessários no código; nomes claros e funções pequenas
- Responder 4xx/5xx adequadamente (ex.: `NotFoundException` no service)

## Configuração de ambiente detalhada

- Variáveis obrigatórias:
  - `AWS_REGION`: região AWS (ex.: `us-east-1`)
  - `DYNAMODB_TABLE`: nome da tabela (ex.: `agenda`)
  - `EVENT_BUS_NAME`: nome do Event Bus (ex.: `agenda-bus`)
- Variáveis opcionais:
  - `AWS_DYNAMODB_ENDPOINT`: endpoint para DynamoDB local (ex.: `http://dynamodb:8000`)
  - `USE_IN_MEMORY`: `true` para usar repositório em memória (dev sem DynamoDB)

## Desenvolvimento local sem Docker

- `USE_IN_MEMORY=true npm start` para rodar a API sem persistência
- Testes: `npm test -- --ci`
- Typecheck: `npm run typecheck`

## Desenvolvimento local com Docker

- Subir serviços: `docker-compose up -d`
- API com DynamoDB Local:
  - `AWS_REGION=us-east-1 DYNAMODB_TABLE=agenda AWS_DYNAMODB_ENDPOINT=http://dynamodb:8000 npm start`

## Deploy e operação

- Build Lambda de Streams: `cd stream-processor && npm install && npm run build`
- Terraform: `cd infra && terraform init && terraform apply -auto-approve`
- CI/CD:
  - CI (`ci.yml`): instala dependências, typecheck, testes, build, Docker
  - CD (`cd.yml`): OIDC, build/push para ECR, `terraform apply`
  - Segredos: `AWS_REGION`, `AWS_ACCOUNT_ID`, `ECR_REPO`, `AWS_OIDC_ROLE_ARN`

## Boas práticas de segurança

- Princípio do menor privilégio em policies IAM
- Segredos gerenciados fora do código (Actions/ambiente)
- DLQ para observabilidade e reprocessamento de falhas

## Observabilidade e monitoramento

- CloudWatch Logs para Lambda
- Acompanhar `FailedEntryCount` no `PutEvents` do EventBridge
- Possível extensão: métricas customizadas, alarms para DLQ

## Runbook de incidentes

- Eventos falhando (DLQ crescendo):
  - Ver Logs da Lambda
  - Validar permissão `events:PutEvents`
  - Reprocessar mensagens da DLQ (mover para fila de retry)
- Erros na API:
  - Verificar variáveis de ambiente
  - Conferir conectividade com DynamoDB (endpoint/região)

## FAQ

- Como consultar por status? Use `GET /agenda?status=scheduled|done|canceled` (GSI).
- Como expirar itens? Defina `ttl` (epoch seconds) ao criar/atualizar; DynamoDB limpa.
- Por que usar Streams? Para propagar mudanças como eventos assíncronos via EventBridge.

## Exemplos de uso (Swagger)

- `POST /agenda`: criar item com `title`, `status`, `scheduledAt`
- `PATCH /agenda/{id}`: atualizar `title`/`description`/`status`/`scheduledAt`/`ttl`
- `GET /agenda/{id}`: recuperar
- `GET /agenda?status=...`: listar
- `DELETE /agenda/{id}`: remover

## Passo a passo: ambiente local

- Pré-requisitos: Docker Desktop, Node.js 20, AWS CLI opcional.
- Subir serviços locais: `docker-compose up -d`.
- Variáveis de ambiente da API:
  - `AWS_REGION=us-east-1`
  - `DYNAMODB_TABLE=agenda`
  - `AWS_DYNAMODB_ENDPOINT=http://dynamodb:8000`
  - `EVENT_BUS_NAME=agenda-bus`
- Rodar API:
  - `npm run dev` para desenvolvimento com reload.
  - `npm run build && npm start` para produção local.

## Passo a passo: provisionamento AWS

- Compilar Lambda do stream processor: `cd stream-processor && npm install && npm run build`.
- `cd infra && terraform init && terraform apply -auto-approve`.
- Outputs: `table_name`, `lambda_name`, `event_bus_name`, `dlq_url`.

## CI/CD

- `ci.yml`: instala deps, typecheck, testes, build e Docker.
- `cd.yml`: assume role OIDC, build/push Docker para ECR e `terraform apply`.
- Segredos necessários:
  - `AWS_REGION`, `AWS_ACCOUNT_ID`, `ECR_REPO`, `AWS_OIDC_ROLE_ARN`.

## Testes

- Unitários: `npm test` (inclui serviço de Agenda com stub de repositório).
- E2E: valida endpoints da API usando Nest Testing + Supertest.
- Typecheck: `npm run typecheck`.

## Endpoints principais

- `POST /agenda`: cria item.
- `GET /agenda/:id`: busca por id.
- `GET /agenda?status=scheduled|done|canceled`: lista via GSI.
- `PATCH /agenda/:id`: atualiza parcial.
- `DELETE /agenda/:id`: remove item.
- Detalhes completos em `docs/api.md`.

## Segurança

- Princípio do menor privilégio em IAM (policy da Lambda pode ser refinada para ARNs específicos).
- Sem armazenamento de segredos no código; use segredos do repositório e variáveis de ambiente.
- DLQ configurada para retenção e inspeção de falhas.

## Observabilidade e logs

- CloudWatch Logs para Lambda.
- Monitoramento de `FailedEntryCount` ao publicar no EventBridge.
- Possível extensão com métricas/alarms (CloudWatch Alarms, SQS ApproximateNumberOfMessagesVisible).

## Operações

- Rollback de Terraform via `terraform destroy` ou planos revertidos.
- Reprocessamento: mover mensagens da DLQ para fila principal ou reexecutar Lambda manualmente.
- Versionamento de imagem Docker por tags (`vX.Y.Z`).

## Troubleshooting

- Testes falhando em `supertest` default import: usar `import * as request from 'supertest'`.
- Erro ao publicar no EventBridge: verificar permissões da Lambda (`events:PutEvents`).
- DynamoDB local: checar `AWS_DYNAMODB_ENDPOINT` e tabela `agenda` criada dinamicamente pela API (Put cria a tabela se provisionada via Terraform; localmente, usar uma ferramenta para criar a tabela se necessário).

## Roadmap e extensões

- Policies IAM mais restritivas e específicas por recurso.
- Observabilidade avançada (tracing distribuído, metrics customizadas).
- Filtros adicionais na listagem (por `scheduledAt` range).
- Rate limiting e autenticação.

## Referências de código

- Config AWS: `src/shared/config/services/aws-config.service.ts:1`
- Dynamo DocumentClient: `src/shared/config/services/dynamo.service.ts:1`
- Swagger/Validação: `src/main.ts:1`
- AppModule: `src/modules/app.module.ts:1`
- Agenda Controller: `src/modules/agenda/controllers/agenda.controller.ts:1`
- Agenda Service: `src/modules/agenda/services/agenda.service.ts:1`
- Agenda Repository: `src/modules/agenda/repositories/agenda.repository.ts:1`
- Entidade Agenda: `src/modules/agenda/entities/agenda-item.entity.ts:1`
- Stream Lambda: `stream-processor/src/index.ts:1`
- Terraform: `infra/main.tf:1`, `infra/provider.tf:1`, `infra/variables.tf:1`
- CI: `.github/workflows/ci.yml:1`; CD: `.github/workflows/cd.yml:1`
