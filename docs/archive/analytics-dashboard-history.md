# Histórico do dashboard analítico

Resumo do plano original e do ensaio de 2026-10-06. Consulte o
[registro integral em português](https://github.com/VarnerDamascenoJr/react-dash/blob/f73e5ba456da6ac24a76b14b9c635dc6f7795819/docs/archive/analytics-dashboard-history.md)
para recuperar o texto, os comandos e os critérios de aceite da época.
Em um clone com histórico completo, use também

```bash
git show f73e5ba:docs/archive/analytics-dashboard-history.md
```

O [backlog](../analytics-dashboard-backlog.md) registra as verificações e
pendências atuais. Para trabalhar no projeto, consulte a
[arquitetura](../architecture.md) e a [política de validação](../testing.md#validation-policy).

## Plano original

O objetivo era permitir a avaliação do portfólio sem exigir conhecimento
do backend. O Sales Event forneceria eventos de vendas, pagamentos, outbox,
e-mails, ingressos e check-ins. A plataforma de observabilidade cuidaria de
SLOs e investigação operacional. Simulação e comparação de estratégias
ficariam no OptiFlow.

A equipe poderia desenvolver a interface e as exportações com a fixture
antes de integrar a API. O plano excluía escrita operacional, mudanças no
banco, autenticação de produção, PDF, substituição do design system,
ingestão de telemetria, previsões e auditoria financeira.

| Etapa | Entrega e critério de aceite |
| --- | --- |
| RD0 | Definir o contrato `sales-analytics-export.v1`, a dependência do Sales e o mapa de telas. Manter login, layout e visão geral em `/`. Substituir a navegação de usuários e produtos por eventos, funil, sobrevivência, exportações e configuração. |
| RD1 | Tipar documento, eventos, janelas, contagens, funil e sobrevivência. Testar transformações puras com a fixture do Sales e com conjuntos vazios. |
| RD2 | Consultar `GET /analytics/export` pelo proxy `/api` com filtros por evento, período e limite. Enviar `X-API-Key` apenas em memória para `SUPPORT` ou `ADMIN`. Explicar erros de filtro, autenticação, permissão, rede ou formato e voltar à fixture. |
| RD3 | Exibir indicadores operacionais, série de cinco minutos, distribuição, funil, tempos até pagamento, e-mail e check-in e tabela de eventos. Tratar espera, erro e ausência de dados nos dois temas e em telas pequenas. |
| RD4 | Preservar o JSON, gerar uma linha CSV por evento ou janela e exportar gráficos visíveis em PNG no navegador. Usar nomes previsíveis e evitar arquivos vazios sem contexto. |
| RD4.1 | Padronizar MUI, textos, painéis, gráficos e unidades `rem`. Permitir rolagem horizontal dentro da tabela e navegar por âncoras sem alterar o contrato. |
| RD5 | Documentar acesso, ambiente, dados de demonstração e API. Repetir a consulta com filtros, conferir os arquivos e demonstrar a recuperação de falhas sem depender do backend para abrir a tela. |

O registro de 2026-10-17 acrescentou português e inglês, seleção persistida,
formatação em BRL, tradução da grade e testes de pluralização, mensagens,
downloads e layout móvel. A [implementação atual](../architecture.md#localization)
usa catálogos por idioma.

## Ensaio integrado de 2026-10-06

A pasta externa `react-dash-sales-api-simulation-2026-10-06/` continha as
evidências originais e não acompanhava o repositório. Estes eram os problemas
observados e os resultados esperados na época.

| ID | Problema | Critério de aceite original |
| --- | --- | --- |
| CFX1 | O export com `limit=10000` retornou 200 vazio e a CLI acusou `NaN`. Suspeitava-se do cálculo de risco de falta de estoque. | Tratar demanda extrema e valores não finitos, manter probabilidades entre 0 e 1 e serializar documentos completos pela API e CLI. Carregar o limite máximo no dashboard. |
| CFX2 | A API enviou sucesso antes de concluir a serialização. | Serializar antes dos cabeçalhos. Responder 500 em falha, registrar contexto sem segredos e recuperar a tela mesmo com um 200 vazio. |
| CFX3 | A chave do exemplo divergia da migração local. | Alinhar exemplos e seeds nos dois projetos. Confirmar 200 para a chave de suporte e 401 para uma inválida. |
| CFX4 | A geração de dados dependia de um script avulso e ajustes manuais de estoque e limites de requisição. | Versionar um gerador parametrizável, tratar 429, exigir opção explícita para recompor estoque e resumir vendas, pagamentos, e-mails, ingressos e check-ins em JSON. |
| CFX5 | As capturas dependiam de automação externa. | Testar a API real e gerar imagens de desktop, tabela, funil, tema escuro e celular em pasta configurável. Limpar a chave antes das capturas. |
| CFX6 | O Chromium em cache divergia da versão do Playwright. | Reproduzir instalação e testes em ambiente limpo, com navegador gerenciado e sem caminhos pessoais. |
| CFX7 | O Recharts recebia dimensões nulas no JSDOM. | Eliminar avisos repetitivos e manter a verificação dos gráficos no navegador real. |
| CFX8 | A ordem crescente escondia operações recentes. | Mostrar eventos recentes primeiro, permitir ordenação manual e conservar a ordem de origem no JSON e CSV. |
| CFX9 | Execuções anteriores esgotaram o estoque de ingresso geral. | Restaurar explicitamente apenas o estoque da demonstração, de forma repetível e sem SQL manual. Gerar uma venda e confirmar o export. |
