# PRD — Pricing, Trial e Onboarding Unificados
## Controle.autos

**Status:** Draft para execução por agente de IA  
**Data:** 2026-04-05  
**Projeto:** Controle.autos  
**Objetivo:** unificar em uma única especificação a nova estrutura de planos (**Start** e **Turbo**), o plano de ativação **Test-drive**, o novo fluxo de onboarding e a introdução de limites de busca por placa.

---

## 1. Resumo executivo

O Controle.autos passará a operar com:

- 2 planos principais públicos: **Start** e **Turbo**
- 1 plano de ativação/trial: **Test-drive**
- onboarding mais forte para capturar dados logo no primeiro acesso
- sistema obrigatório de limite para busca por placas em **todos os planos**
- upsells centralizados para expansão de receita

A intenção desta mudança é resolver 4 problemas ao mesmo tempo:

1. simplificar a escolha comercial do produto;
2. melhorar a captura de dados da loja ainda no onboarding;
3. reduzir o risco de abandono precoce por falta de configuração;
4. impedir abuso da busca por placas, já que esse recurso consome API e não é o core do produto.

---

## 2. Objetivo do projeto

Implementar, em uma única entrega coerente:

- nova estrutura comercial de planos;
- novo fluxo de onboarding in-app;
- trial operacional com Test-drive;
- feature gating centralizado por plano;
- quotas de uso para busca por placas;
- base pronta para upgrade, downgrade, billing e expansão futura.

---

## 3. Não objetivos

Este PRD **não** inclui:

- redesign completo do dashboard;
- plano enterprise;
- programa de indicação;
- engine avançada de promoções/cuponagem;
- definição final de integração com portais agora;
- expansão de recursos fora do roadmap atual;
- transformar a busca por placa em serviço de consulta veicular geral.

---

## 4. Decisão de produto

### 4.1 Planos oficiais do produto

O produto passa a operar com os seguintes estados/plano:

- **Test-drive** → trial de ativação
- **Start** → plano pago de entrada
- **Turbo** → plano pago principal

### 4.2 Exibição pública

Na página pública de preços, exibir apenas:

- **Start**
- **Turbo**

O **Test-drive** não deve ser tratado como plano âncora de pricing. Ele é um mecanismo de ativação/trial.

### 4.3 Posicionamento de cada camada

#### Test-drive

Plano de teste e ativação inicial. Serve para o usuário experimentar o produto, cadastrar o primeiro veículo e perceber valor rapidamente. **Duração: 7 dias corridos.**

#### Start

Plano de entrada para colocar a loja no ar, começar a captar leads e operar de forma simples.

#### Turbo

Plano principal para revendas que querem operar com mais estrutura, mais capacidade e mais controle comercial.

---

## 5. Tabela oficial de preços

### 5.1 Plano Start

- **Mensal:** R$ 97/mês
- **Anual:** R$ 970/ano

### 5.2 Plano Turbo

- **Mensal:** R$ 197/mês
- **Anual:** R$ 1.970/ano

### 5.3 Regra do anual

A interface deve comunicar:

- **2 meses grátis**
- **16,67% OFF**

### 5.4 Cálculo do desconto anual

#### Start

- 12 meses no mensal = `97 × 12 = 1.164`
- anual = `970`
- economia = `194`
- desconto = `194 / 1.164 = 16,67%`

#### Turbo

- 12 meses no mensal = `197 × 12 = 2.364`
- anual = `1.970`
- economia = `394`
- desconto = `394 / 2.364 = 16,67%`

### 5.5 Regra de exibição

A UI pode exibir algo como:

- **R$ 970/ano · 2 meses grátis · 16,67% OFF**
- **R$ 1.970/ano · 2 meses grátis · 16,67% OFF**

Opcionalmente, pode mostrar também o equivalente mensal:

- Start anual ≈ **R$ 80,83/mês**
- Turbo anual ≈ **R$ 164,17/mês**

---

## 6. Matriz oficial de planos

## 6.1 Test-drive

**Função:** trial total / ativação do produto.

### Entitlements

- 1 loja
- até **1 veículo ativo**
- subdomínio da plataforma
- **1 crédito de IA**
- **3 buscas por placa**
- CRM em lista simples
- templates simples
- métricas simples ou mínimas
- sem domínio próprio incluso
- sem Kanban
- sem métricas detalhadas
- sem integração com portais
- sem suporte prioritário

### Observação

O Test-drive deve ser suficiente para provar o fluxo principal do produto, mas não pode ser confortável o bastante para substituir um plano pago.

### Duração e expiração

- **Duração:** 7 dias corridos a partir do cadastro.
- **Após expiração:** a conta entra em estado **read-only**:
  - o usuário pode acessar o dashboard e visualizar dados já cadastrados;
  - não pode criar, editar, publicar ou usar recursos pagos/limitados;
  - geração por IA e busca por placa ficam bloqueadas;
  - CTAs claros de upgrade para Start e Turbo devem ser exibidos.
- **Grace period:** 7 dias adicionais em modo read-only após a expiração.
  - todos os dados permanecem visíveis;
  - upgrade disponível a qualquer momento;
  - nenhuma ação destrutiva automática.
- **Após grace period (14 dias desde o cadastro):**
  - conta permanece bloqueada para escrita;
  - dados armazenados por mais **90 dias**;
  - após 90 dias, o sistema pode arquivar ou excluir os dados conforme política do produto.

---

## 6.2 Start

**Perfil:** lojista que quer colocar a loja no ar e começar a operar sem complexidade.

### Entitlements

- 1 loja incluída
- até **15 veículos ativos**
- **subdomínio** da plataforma
- **10 créditos avulsos iniciais** de IA
- **5 créditos mensais** de IA
- CRM em **lista simples**
- templates de post com **modelos simples**
- métricas **simples**
- vitrine pública da loja
- captação de leads padrão do produto
- gestão de veículos
- pode contratar upsell de domínio próprio

### Não inclui

- domínio próprio incluso
- Kanban
- template com variáveis
- métricas detalhadas
- suporte prioritário via WhatsApp
- integração com portais

---

## 6.3 Turbo

**Perfil:** revenda que já quer operar com mais estrutura, mais capacidade e mais controle.

### Entitlements

- 1 loja incluída
- até **50 veículos ativos**
- **domínio próprio incluído**
- **50 créditos mensais** de IA
- CRM em **Kanban**
- templates personalizados com **variáveis**
- métricas **mais detalhadas**
- **suporte prioritário via WhatsApp**
- benefício exclusivo futuro: **integração com portais**

### Exclusivo do Turbo

- domínio próprio incluído
- CRM Kanban
- templates com variáveis
- métricas detalhadas
- suporte prioritário via WhatsApp
- integração com portais no futuro

---

## 7. Upsells oficiais

### 7.1 Loja adicional

- **R$ 79/mês por loja adicional**

### 7.2 Usuário adicional

- **R$ 29/mês por seat**

### 7.3 Pacote extra de IA

- **50 créditos = R$ 29,90**

### 7.4 Domínio próprio no Start

- **R$ 29,90/mês**

---

## 8. Novo fluxo de onboarding

## 8.1 Princípio do onboarding

O onboarding deve capturar mais dados logo no início, porque muitos usuários deixam para configurar depois e acabam esquecendo informações importantes da loja.

Ao mesmo tempo, o onboarding não deve criar atrito excessivo antes do primeiro momento de valor.

Por isso, o fluxo deve separar claramente:

- **dados obrigatórios**
- **dados opcionais/enriquecimento**

---

## 8.2 Entrada no onboarding

Fluxo esperado:

1. usuário se registra com **email e senha**;
2. entra no dashboard;
3. surge um **popup/modal com fundo blur** bloqueando a experiência principal até completar os passos obrigatórios iniciais;
4. o modal deve mostrar progresso visível, por exemplo: **Passo 2 de 6**.

---

## 8.3 Etapas propostas

### Step 1 — Register

Campos:

- email
- password

### Step 2 — Perfil do responsável (**obrigatório**)

Campos:

- nome do usuário
- WhatsApp

### Step 3 — Dados da loja (**obrigatório**)

Campos:

- nome da loja
- pergunta: **já possui domínio próprio?**
  - `sim`
  - `não`
- se `sim`, mostrar campo para informar o domínio atual
- se `não`, seguir normalmente com subdomínio gerado pela lógica já existente

### Step 4 — Contexto comercial (**opcional / pode pular**)

Campos:

- como conheceu a Controle.autos
- qual plataforma popular usa hoje

### Step 5 — Identidade e presença digital (**opcional**)

Campos:

- logo da loja
- cor principal
- endereço
- links de redes sociais

### Step 6 — Primeira ativação (**incentivado, não bloqueante**)

CTA principal:

- cadastrar o primeiro carro

Comportamento:

- o Step 6 **não bloqueia** o acesso ao dashboard;
- se o usuário pular, um **alerta persistente** (banner ou card) deve lembrá-lo de cadastrar o primeiro veículo enquanto o cadastro não for feito;
- o alerta deve ser visível mas não intrusivo, e desaparece após o primeiro veículo ser cadastrado.

Recompensa / valor percebido:

- o usuário do Test-drive deve ver claramente que possui:
  - **1 crédito de IA**
  - **3 buscas por placa**

Importante: esses benefícios fazem parte do entitlement do Test-drive. Não devem ser duplicados como bônus solto extra, salvo decisão futura explícita.

---

## 8.4 Obrigatório vs opcional

### Obrigatório

- nome do usuário
- WhatsApp
- nome da loja
- pergunta sobre domínio próprio
- primeiro momento de ativação: incentivo a cadastrar o primeiro carro (não bloqueante, com alerta persistente)

### Opcional

- como conheceu a Controle.autos
- qual plataforma usa atualmente
- logo
- cor principal
- endereço
- redes sociais

### Regras de UX

- campos opcionais devem permitir **skip**
- progresso deve ser visível
- salvar parcial quando possível
- o usuário não deve perder o que já preencheu ao fechar/voltar

---

## 8.5 Regra do domínio no onboarding

A lógica de slug/subdomínio já existe.

Portanto, este onboarding **não precisa reinventar a lógica do slug**.

A única mudança obrigatória aqui é perguntar:

- **Você já possui domínio próprio?**

Se sim:
- armazenar o domínio informado
- usar isso depois no fluxo de configuração/validação de domínio

Se não:
- seguir normalmente com a estrutura de subdomínio já existente

---

## 9. Busca por placas — quota obrigatória em todos os planos

## 9.1 Problema

A busca por placas consome API e pode sofrer abuso.

O produto **não** deve ser tratado como ferramenta de busca de informações veiculares.

Portanto, nenhum plano pode ter busca por placa ilimitada.

---

## 9.2 Regra obrigatória

Todos os planos devem ter limite de busca por placa.

### Valor fixo já definido

- **Test-drive:** 3 buscas por placa

### Start

- **20 buscas por placa / mês** (15 base + 5 margem para erros de digitação)

### Turbo

- **60 buscas por placa / mês** (50 base + 10 margem para erros de digitação)

### Importante

Os limites de Start e Turbo **não devem ser hardcoded como ilimitados**.

---

## 9.3 Requisitos de implementação da quota de placa

O sistema deve ter:

- controle de consumo por plano
- bloqueio ao atingir o limite
- feedback claro no dashboard
- contagem visível de saldo restante
- persistência de uso
- possibilidade de ajuste administrativo/manual
- estrutura configurável para mudar limites futuramente sem refatoração grande

### Recomendação técnica

Criar algo equivalente a:

```ts
plateSearchEntitlement = {
  includedSearches: number,
  cycle: 'trial_total' | 'monthly' | 'custom',
  remainingSearches: number,
}
```

O nome exato pode variar, mas a lógica deve existir.

---

## 9.4 Antiabuso

Além da quota por plano, o agente deve considerar proteção extra, como:

- rate limit por usuário/autenticação
- rate limit por IP quando fizer sentido
- logs de uso
- diferenciação entre sucesso e erro na contagem, se isso fizer sentido técnico

A implementação deve deixar claro que a busca por placa é um recurso de apoio ao cadastro e não uma central de consulta.

---

## 10. Regras de negócio por plano

### 10.1 Loja incluída

Todo plano inclui **1 loja**.

### 10.2 Loja adicional

O total de lojas permitidas deve obedecer:

```txt
lojas permitidas = 1 + quantidade de lojas adicionais contratadas
```

### 10.3 Usuário adicional

O sistema deve suportar seats contratados e bloquear criação acima do total permitido.

### 10.4 Limite de veículos

- Test-drive: **1**
- Start: **15**
- Turbo: **50**

A validação deve ocorrer no servidor, não apenas no client.

### 10.5 IA

#### Test-drive
- 1 crédito de IA

#### Start
- 10 créditos avulsos iniciais (tipo top-up, **não expiram**)
- 5 créditos mensais

#### Turbo
- 50 créditos mensais

#### Regras gerais

- consumir primeiro os créditos mensais
- depois consumir créditos avulsos/top-up
- créditos comprados entram no bolso cumulativo
- o Start pode comprar créditos extras
- o Turbo pode comprar créditos extras
- créditos avulsos/top-up **não expiram**

### 10.6 CRM

- Test-drive: lista simples
- Start: lista simples
- Turbo: Kanban

### 10.7 Templates de post

- Test-drive: simples
- Start: simples
- Turbo: com variáveis

### 10.8 Métricas

- Test-drive: simples ou mínimas
- Start: simples
- Turbo: detalhadas

### 10.9 Domínio

- Test-drive: subdomínio
- Start: subdomínio
- Start + upsell: domínio próprio
- Turbo: domínio próprio incluído

### 10.10 Integração com portais

A integração com portais deve ser tratada como:

- benefício exclusivo do Turbo
- funcionalidade futura
- não obrigatória para entrega imediata deste PRD

---

## 11. Entitlement centralizado esperado

O agente deve centralizar a lógica de planos em uma camada própria.

Exemplo de estrutura lógica:

```ts
plan = 'test_drive' | 'start' | 'turbo'
billingCycle = 'monthly' | 'yearly' | 'trial'

entitlements = {
  vehicleLimit: number,
  includedStores: number,
  additionalStoresPurchased: number,
  additionalSeatsPurchased: number,
  hasCustomDomainIncluded: boolean,
  canBuyCustomDomainAddon: boolean,
  monthlyAiCredits: number,
  initialOneTimeAiCredits: number,
  crmMode: 'list' | 'kanban',
  postTemplateMode: 'simple' | 'variables',
  metricsMode: 'minimal' | 'simple' | 'detailed',
  hasPriorityWhatsappSupport: boolean,
  hasPortalIntegrationFutureFlag: boolean,
  plateSearchLimit: number,
  plateSearchCycle: 'trial_total' | 'monthly' | 'custom',
}
```

O nome exato pode variar, mas a lógica deve existir.

---

## 12. Requisitos funcionais

## 12.1 Pricing page

A pricing page deve:

- exibir apenas Start e Turbo;
- permitir alternância entre mensal e anual;
- exibir “2 meses grátis”;
- exibir “16,67% OFF”;
- destacar o Turbo como plano recomendado;
- deixar claros os upsells;
- mostrar que o Start usa subdomínio;
- mostrar que o Turbo inclui domínio próprio;
- mostrar que a integração com portais é benefício futuro do Turbo.

## 12.2 Trial / Test-drive

O sistema deve permitir um estado inicial de trial com Test-drive.

Esse estado deve:

- limitar a 1 veículo;
- limitar a 1 crédito de IA;
- limitar a 3 buscas por placa;
- incentivar o cadastro do primeiro carro;
- tornar o upgrade para Start/Turbo muito claro.

## 12.3 Onboarding in-app

O onboarding deve:

- ocorrer após login/entrada no dashboard;
- usar modal/popup com fundo blur;
- separar etapas obrigatórias e opcionais;
- armazenar os dados coletados;
- orientar o usuário até o primeiro valor percebido.

## 12.4 Billing / assinatura

O sistema deve permitir:

- Start mensal
- Start anual
- Turbo mensal
- Turbo anual

> **Dependência:** a integração Asaas atual (Phase 7) pode precisar de ajustes para suportar ciclo de assinatura anual. Validar antes de implementar.

## 12.5 Upgrade / downgrade

O sistema deve suportar:

- Test-drive → Start
- Test-drive → Turbo
- Start → Turbo
- Turbo → Start
- mensal ↔ anual

---

## 13. Requisitos técnicos

### 13.1 Banco de dados

O agente deve adaptar a modelagem para suportar:

- `test_drive`, `start`, `turbo`
- ciclo `trial`, `monthly`, `yearly`
- quotas de busca por placa
- créditos mensais e avulsos
- domínio próprio como upsell do Start
- múltiplas lojas adicionais
- múltiplos seats adicionais
- progresso/status de onboarding

### 13.2 Compatibilidade com legado

Se houver enums antigos como `lite`, `elite`, `pro`, o agente pode:

- migrar os valores; ou
- manter mapeamento temporário interno.

Mas a camada de produto deve refletir apenas:

- Test-drive
- Start
- Turbo

### 13.3 Entitlement centralizado

As regras não devem ficar espalhadas em componentes soltos.

Criar uma camada como:

```txt
lib/plans/
lib/entitlements/
lib/billing/
lib/onboarding/
```

### 13.4 Plate search configurable

Os limites de placa devem ser configuráveis.

O agente deve evitar uma implementação que exija refatoração grande para mudar os números depois.

### 13.5 Persistência de onboarding

O onboarding deve poder:

- salvar progresso;
- retomar onde parou;
- distinguir passo obrigatório de opcional.

---

## 14. Critérios de aceite

Esta entrega será considerada correta quando:

1. o produto expuser Start e Turbo como planos públicos;
2. o Test-drive existir como trial funcional;
3. o Test-drive limitar a 1 veículo;
4. o Test-drive limitar a 1 crédito de IA;
5. o Test-drive limitar a 3 buscas por placa;
6. o Start limitar a 15 veículos;
7. o Turbo limitar a 50 veículos;
8. o Start usar subdomínio por padrão;
9. o Turbo incluir domínio próprio;
10. o Start oferecer 10 créditos avulsos + 5 mensais;
11. o Turbo oferecer 50 créditos mensais;
12. o Start usar CRM em lista simples;
13. o Turbo usar CRM em Kanban;
14. o Start usar templates simples;
15. o Turbo usar templates com variáveis;
16. o Start mostrar métricas simples;
17. o Turbo mostrar métricas detalhadas;
18. o pricing anual exibir 2 meses grátis;
19. o pricing anual exibir 16,67% OFF;
20. o onboarding in-app com modal/blur existir;
21. o onboarding separar obrigatório e opcional;
22. o onboarding perguntar se o usuário já possui domínio próprio;
23. existir quota de busca por placa em todos os planos (Test-drive: 3, Start: 20/mês, Turbo: 60/mês);
24. a busca por placa não ficar ilimitada em nenhum plano;
25. upsells oficiais estarem modelados;
26. a base suportar upgrade e downgrade;
27. Test-drive expirar após 7 dias com estado read-only;
28. grace period de 7 dias após expiração do Test-drive;
29. retenção de dados por 90 dias após grace period;
30. alerta persistente para cadastro do primeiro veículo no dashboard.

---

## 15. Casos de borda

### 15.1 Downgrade com excesso de veículos

Se um cliente Turbo voltar para Start com mais de 15 veículos ativos:

- não apagar veículos automaticamente;
- bloquear criação/reativação acima do limite;
- exibir estado de excesso no painel.

### 15.2 Downgrade com domínio próprio

Se um cliente sair do Turbo para Start sem contratar upsell de domínio:

- não remover de forma silenciosa;
- marcar pendência;
- orientar contratação do add-on ou retorno ao subdomínio.

### 15.3 Redução de seats abaixo do uso atual

- não apagar usuários automaticamente;
- bloquear novos convites/criações;
- exigir regularização.

### 15.4 Consumo de placa esgotado

Ao atingir o limite de buscas por placa:

- bloquear novas buscas;
- mostrar mensagem clara;
- deixar explícito que o recurso é limitado para evitar abuso e custo excessivo;
- manter o restante do cadastro manual disponível.

---

## 16. Instruções diretas ao agente

Implemente esta mudança como **uma refatoração unificada de pricing + onboarding + trial + entitlements**, não como várias iniciativas desconectadas.

### Ordem recomendada

1. modelar Test-drive, Start e Turbo
2. centralizar entitlements
3. implementar quotas de placa
4. adaptar billing / pricing page
5. implementar onboarding in-app
6. ligar onboarding ao primeiro carro
7. preparar upgrade/downgrade

### Não fazer

- não deixar busca por placa ilimitada;
- não tratar o produto como ferramenta de consulta veicular;
- não reinventar a lógica de slug já existente;
- não perguntar slug neste PRD como nova obrigação;
- não duplicar o benefício do Test-drive como bônus extra solto;
- não espalhar regras de plano em múltiplos componentes sem centralização.

---

## 17. Definition of Done

O trabalho só está pronto quando:

- Test-drive, Start e Turbo estiverem refletidos na modelagem;
- a página de pricing mostrar corretamente Start/Turbo;
- o onboarding novo estiver funcional;
- obrigatório vs opcional estiver implementado;
- limites de veículo, IA e placa estiverem funcionando;
- domínio, CRM, métricas e templates respeitarem o plano;
- o trial conduzir ao cadastro do primeiro carro;
- os limites de placa de Start e Turbo estiverem documentados pelo agente;
- a base estiver pronta para vender e operar com essa nova estrutura sem ambiguidade.

---

## 18. Resumo final

Este PRD une, em uma única entrega, a nova estrutura comercial e a nova lógica de ativação do Controle.autos.

A mudança deve produzir um produto com:

- pricing mais simples;
- ativação melhor;
- coleta de dados mais inteligente;
- trial controlado;
- proteção contra abuso da API de placas;
- base mais coerente para evolução futura.

O foco deve ser: **clareza comercial, ativação rápida, proteção de margem e simplicidade para o lojista.**
