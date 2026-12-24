# NÔDJUNTA MOBILIDADE — Backend

## Funcionalidades implementadas

- [x] Estrutura Node.js, Express e TypeScript
- [x] Ligação ao Supabase
- [x] Autenticação
- [x] Criação de viagens
- [x] Histórico de viagens
- [x] Aceitação de viagens
- [x] Início de viagens
- [x] Conclusão de viagens
- [x] Rotas de notificações
- [x] Rotas administrativas
- [x] Rota de cancelamento

## Validação

- [x] Compilação TypeScript
- [ ] Testes completos da API
- [ ] Teste completo de cancelamento
- [ ] Testes de notificações
- [ ] Testes com passageiros e motoristas

## Estados das viagens

- requested
- accepted
- in_progress
- completed
- cancelled

## Cancelamento

Endpoint: PATCH /api/trips/:id/cancel

A rota está implementada.
A integração com a base de dados está pendente.

Não executar trip_cancellation.sql antes da revisão.

## Próxima etapa

Validar o fluxo completo de uma viagem antes
de considerar o backend concluído.
