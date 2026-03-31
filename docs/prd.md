# PRD

**Versão:** 1.1

**Status:** Documento-base para execução

**Produto:** Controle.autos

**Tipo:** SaaS B2B para revendas de veículos

**Foco:** PRD operacional para implementação com agente de desenvolvimento

---

# 1. Visão do produto

O **Controle.autos** é uma plataforma SaaS B2B para revendas de veículos, com foco em resolver problemas de **front-office**:

- presença digital
- gestão de estoque
- captação de leads
- geração de conteúdo
- agilidade comercial

O produto não tem como prioridade inicial resolver back-office pesado, como financeiro complexo, contratos ou rotinas fiscais extensas.

Seu objetivo é permitir que a revenda:

- pareça mais profissional
- transmita confiança
- publique estoque com rapidez
- gere conteúdo com facilidade
- capte e organize leads
- mantenha presença digital própria

### Síntese do produto

> O Controle.autos ajuda revendas a vender melhor, parecer mais confiáveis e operar com mais agilidade no digital.
> 

---

# 2. Objetivo deste PRD

Este PRD define a base funcional do produto para orientar:

- desenvolvimento do sistema
- execução por agente de desenvolvimento
- priorização de features
- arquitetura funcional
- regras de negócio
- critérios de aceite
- evolução futura

Este documento deve ser tratado como referência central para implementação.

---

# 3. Público-alvo

## 3.1 Usuário principal

Dono da revenda ou responsável direto pela operação comercial.

## 3.2 Usuário secundário

Vendedor da loja, especialmente em cenários com multiusuário.

## 3.3 Perfil do público

- baixa ou média maturidade digital
- pouca tolerância a software complexo
- valoriza rapidez, clareza e resultado
- depende de WhatsApp, marketplaces e redes sociais
- quer presença digital sem esforço excessivo
- opera principalmente com carros e motos
- trabalha, em geral, com até 30 veículos

---

# 4. Proposta de valor

O produto entrega:

- site profissional da loja
- gestão centralizada do estoque
- cadastro assistido por placa
- geração de descrição com IA
- templates de texto para posts
- captura de leads
- integração passiva com portais via XML
- QR Codes e links curtos para conexão entre carro físico e página digital

---

# 5. Escopo funcional do produto

O produto será dividido nestes domínios:

1. autenticação e tenant
2. configuração da loja
3. arquitetura de domínios e roteamento
4. cadastro e gestão de veículos
5. integração por placa
6. IA e geração de conteúdo
7. sistema de créditos
8. site público
9. links curtos e QR Codes
10. leads e CRM
11. analytics
12. feed XML
13. planos, billing e permissões

---

# 6. Decisões estruturais

## 6.1 Cadastro em etapas

O cadastro de veículo será feito em **wizard por etapas**.

## 6.2 Persistência final

A tabela `vehicles` representa o **registro final válido** do veículo.

Isso significa:
- o veículo não precisa ser salvo na tabela principal no primeiro passo
- o fluxo pode operar com estado temporário
- o registro final só é criado quando os campos obrigatórios estiverem completos

## 6.3 Consequência prática

Faz sentido manter campos obrigatórios da tabela `vehicles` como `NOT NULL`, desde que o salvamento final ocorra apenas após a conclusão do fluxo.

## 6.4 Integração por placa

A integração por placa é **assistiva**, não autoritativa.

Ela:
- ajuda a preencher
- reduz trabalho manual
- pode falhar
- pode retornar dados incompletos
- exige revisão do usuário

## 6.5 MVP sem FIPE ativa

No MVP, não haverá integração FIPE ativa como parte central do fluxo.

O cadastro será:
- manual
- assistido por placa
- com complementação manual quando necessário

A FIPE pode existir futuramente como camada adicional de enriquecimento.

## 6.6 Gerador de card fora do MVP

A geração de card/imagem promocional não faz parte do MVP.

No MVP, o domínio de marketing e conteúdo inclui:
- descrição com IA
- template de texto
- cópia rápida de conteúdo

---

# 7. Arquitetura de domínios e roteamento

O Controle.autos opera com separação clara entre domínio institucional, aplicação autenticada e sites públicos de tenants.

## 7.1 Domínio principal

`controle.autos`

Responsável por:
- site institucional
- páginas comerciais
- planos
- páginas legais
- conteúdo público
- documentação pública
- rotas curtas públicas, quando aplicável

## 7.2 Aplicação autenticada

`app.controle.autos`

Responsável por:
- login
- painel do lojista
- área administrativa
- gestão de veículos
- leads
- configurações
- billing
- ferramentas internas

## 7.3 Sites públicos dos tenants

`{slug}.controle.autos`

Responsável por:
- site público da loja
- vitrine da revenda
- páginas de veículos
- contato com comprador final

## 7.4 Regras de isolamento

- o domínio principal não serve dashboard
- o subdomínio `app` não serve marketing público
- subdomínios de tenant não servem área administrativa
- o sistema deve isolar claramente contexto institucional, contexto autenticado e contexto público do tenant

## 7.5 Subdomínios reservados

Os seguintes subdomínios não podem ser usados por tenants:

- `app`
- `www`
- `api`
- `admin`
- `mail`
- `blog`
- `docs`
- `help`

## 7.6 Short links

O sistema deve suportar links curtos por veículo.

A implementação pode ocorrer por:
- rota curta no domínio principal
- domínio curto dedicado no futuro

## 7.7 URL canônica e URL curta

Cada veículo poderá possuir:
- URL pública canônica da página do veículo
- URL curta para QR Code e divulgação rápida

Exemplo conceitual:
- canônica: `https://lojax.controle.autos/veiculo/honda-civic-2020`
- curta: `https://controle.autos/v/7K2P9`

## 7.8 Estrutura interna vs URL pública

A estrutura interna de rotas da aplicação pode ser diferente da URL pública exposta ao usuário, desde que:
- o comportamento seja consistente
- os redirects/rewrite preservem a experiência esperada
- a separação entre contextos permaneça clara

---

# 8. Requisitos funcionais detalhados

---

# 8.1 Autenticação e tenant

## RF-001 — Criar conta

O sistema deve permitir criação de conta com email e senha.

### Critérios de aceite

- email único
- senha válida
- login possível após cadastro

## RF-002 — Login

O sistema deve permitir autenticação segura.

### Critérios de aceite

- login com email e senha
- logout
- recuperação de acesso
- sessão persistida

## RF-003 — Tenant por loja

Cada conta opera dentro de um tenant.

### Critérios de aceite

- o usuário autenticado acessa apenas seus dados
- o tenant possui slug único
- o tenant possui plano associado

---

# 8.2 Configuração da loja

## RF-004 — Dados da loja

O sistema deve permitir configurar os dados principais da revenda.

### Campos

- nome da loja
- slug
- CNPJ
- WhatsApp
- email
- endereço
- logo
- cor principal

### Critérios de aceite

- dados editáveis
- refletidos no site público

## RF-005 — Template de post

O tenant deve poder definir um modelo de texto com variáveis.

### Variáveis previstas

- {modelo}
- {ano}
- {preco}
- {km}
- {opcionais}

## RF-006 — Modo de captura de lead

O tenant deve escolher entre:
- WhatsApp direto
- formulário

## RF-007 — Configuração de domínio

O sistema deve manter configuração de domínio por loja.

### Regras

- Lite: subdomínio por padrão
- Lite: domínio próprio como upsell
- Elite/Pro: domínio próprio incluído no primeiro ano

## RF-008 — Verificação de domínio já registrado

O sistema deve verificar se o tenant já possui domínio customizado registrado antes de permitir novo vínculo ou nova configuração de domínio.

### Critérios de aceite

- tenant não pode registrar múltiplos domínios ativos indevidamente
- o sistema deve identificar se já existe domínio vinculado ao tenant
- o painel deve exibir com clareza o status do domínio
- o sistema deve impedir fluxo duplicado de configuração quando já houver domínio ativo
- deve existir distinção entre:
    - sem domínio configurado
    - domínio pendente de validação
    - domínio ativo
    - domínio com erro

---

# 8.3 Cadastro e gestão de veículos

## RF-009 — Wizard de cadastro

O cadastro de veículo deve acontecer em etapas.

### Etapas sugeridas

1. origem dos dados
2. dados principais
3. dados técnicos
4. preço e condição
5. mídia
6. revisão e publicação

## RF-010 — Cadastro por placa

O sistema deve permitir iniciar cadastro informando a placa.

### Critérios de aceite

- placa válida pode ser consultada
- sistema tenta preencher automaticamente
- usuário continua o fluxo mesmo com retorno parcial

## RF-011 — Cadastro manual

O sistema deve permitir cadastro sem integração externa.

## RF-012 — Edição de veículo

Veículo salvo pode ser editado posteriormente.

## RF-013 — Exclusão de veículo

Usuário autorizado pode remover veículo.

## RF-014 — Listagem de veículos

O painel deve exibir veículos do tenant.

### Filtros mínimos

- marca
- modelo
- placa
- status

## RF-015 — Upload de fotos

O usuário deve poder subir múltiplas fotos.

### Regras

- ordenar fotos
- definir capa
- fotos usadas no site público

## RF-016 — Status do veículo

O veículo deve suportar os status:

- `available`
- `reserved`
- `sold`
- `hidden`

### Comportamento

- available: visível publicamente
- reserved: visível com destaque de reservado
- sold: não visível publicamente
- hidden: não visível publicamente

---

# 8.4 Integração por placa (apiplacas)

## RF-017 — Consulta por placa

O sistema deve consultar a API da WD Sistemas / apiplacas a partir da placa.

## RF-018 — Armazenamento do payload bruto

O sistema deve armazenar o payload retornado para auditoria e debug.

### Motivo

A API pode retornar:
- dados completos
- dados parciais
- campos inconsistentes entre veículos semelhantes
- variações entre nacional e importado

## RF-019 — Mapeamento de dados

O sistema deve transformar o retorno da API em campos internos normalizados.

### Campos mapeáveis esperados

- placa
- marca
- modelo
- versão
- ano
- ano modelo
- chassi
- cor
- origem
- município
- UF
- combustível
- cilindradas
- tipo de veículo
- segmento
- subsegmento
- outros campos úteis disponíveis

## RF-020 — Tolerância a retorno parcial

Se o retorno vier incompleto, o sistema não pode bloquear o fluxo indevidamente.

### Deve acontecer

- preencher o que vier
- destacar o que está faltando
- permitir preenchimento manual
- permitir salvar ao final, desde que os obrigatórios estejam completos

## RF-021 — Regras para importados

O sistema deve considerar que veículos importados podem ter payload mais incompleto ou inconsistente que nacionais.

## RF-022 — Campos faltantes obrigam revisão

Se a API não retornar campos mínimos para persistência final, o usuário deve completar manualmente.

## RF-023 — Estratégia de confiança do dado

O sistema deve tratar dados da API como pré-preenchimento, não como verdade definitiva.

---

# 8.5 IA e geração de conteúdo

## RF-024 — Gerar descrição com IA

O sistema deve permitir gerar descrição comercial curta para o veículo.

### Critérios

- baseada nos dados do veículo
- com tom persuasivo
- salva no veículo
- consome créditos

## RF-025 — Gerar texto de post

O sistema deve gerar texto com base no template do tenant.

### Critérios

- substitui variáveis corretamente
- pode ser copiado rapidamente
- consome créditos, se aplicável pela regra definida

---

# 8.6 Sistema de créditos

## RF-026 — Créditos mensais

Cada tenant deve ter saldo mensal conforme plano.

## RF-027 — Créditos avulsos

Tenant pode possuir créditos adicionais acumulativos.

## RF-028 — Ordem de consumo

O sistema deve consumir primeiro créditos mensais e depois créditos avulsos.

## RF-029 — Ledger de créditos

Toda movimentação deve ser registrada.

### Operações mínimas

- renovação mensal
- uso em descrição
- uso em post
- compra de recarga
- ajuste manual

---

# 8.7 Site público

## RF-030 — Página pública da loja

Cada tenant deve ter uma página pública própria.

## RF-031 — Página pública do veículo

Cada veículo elegível deve possuir página pública.

## RF-032 — Botão de interesse

A página do veículo deve respeitar a configuração do tenant:
- WhatsApp direto
- formulário

## RF-033 — SEO básico

O site público deve ser amigável para indexação.

### Mínimos

- title
- meta description
- slug legível
- renderização adequada

---

# 8.8 Links curtos e QR Codes

## RF-034 — Link curto por veículo

O sistema deve gerar um identificador curto por veículo para divulgação rápida.

### Critérios de aceite

- o short code deve ser único
- o short code deve apontar para a página pública canônica do veículo
- o redirecionamento deve ser rastreável

## RF-035 — QR Code por veículo

O sistema deve gerar QR Code por veículo publicado.

### Critérios de aceite

- QR Code aponta para a URL curta ou canônica configurada
- QR Code pode ser baixado pelo lojista
- QR Code pode ser usado em vidro, etiquetas e materiais impressos

## RF-036 — Compatibilidade com domínio curto futuro

A arquitetura deve permitir que links curtos sejam servidos futuramente por um domínio mais curto, sem depender de refatoração estrutural do domínio do produto.

## RF-037 — Analytics de acesso por QR/short link

Acesso originado por short link ou QR Code deve poder gerar evento analítico.

---

# 8.9 Leads e CRM

## RF-038 — Captura por formulário

Lead enviado via formulário deve ser salvo no tenant correto.

## RF-039 — Captura por clique WhatsApp

Mesmo em modo direto, o clique deve gerar evento rastreável.

## RF-040 — Listagem de leads

O painel deve listar leads.

## RF-041 — Status do lead

Lead deve suportar status:

- `new`
- `in_progress`
- `converted`
- `lost`

## RF-042 — CRM simples

O usuário deve conseguir visualizar e atualizar andamento.

## RF-043 — Kanban

Visualização Kanban poderá existir em planos compatíveis, mas não é requisito obrigatório do MVP.

---

# 8.10 Analytics

## RF-044 — Eventos do site público

O sistema deve registrar:
- page_view
- whatsapp_click
- lead_submit
- short_link_click
- qr_access
- eventos relevantes do site público

---

# 8.11 Feed XML

## RF-045 — Feed por tenant

Cada loja deve ter feed XML próprio.

## RF-046 — Estoque exportável

O feed deve refletir apenas veículos compatíveis com publicação/exportação.

## RF-047 — Atualização do feed

Mudanças no estoque devem refletir no XML.

---

# 8.12 Planos, billing e permissões

## RF-048 — Regras por plano

O sistema deve aplicar limites e recursos por plano.

### Lite

- até 10 veículos
- subdomínio
- domínio próprio como upsell

### Elite

- até 30 veículos
- domínio do primeiro ano incluso
- plano principal

### Pro

- até 70 veículos
- multiusuário
- recursos avançados

## RF-049 — Renovação de créditos

Ao confirmar renovação de assinatura, o sistema deve resetar créditos mensais do tenant conforme plano.

## RF-050 — Usuário admin

Admin da loja possui acesso total.

## RF-051 — Usuário vendedor

Vendedor possui acesso restrito.

### Exemplo de restrição

- pode cadastrar
- pode editar parte operacional
- não pode apagar dados críticos
- não vê áreas administrativas sensíveis

---

# 9. Campos mínimos obrigatórios para persistência final do veículo

## 9.1 Obrigatórios para salvar em `vehicles`

- tenant_id
- type
- body_type
- status
- brand
- model
- version
- title
- slug
- fipe_code, se o modelo final mantiver esse campo como obrigatório
- fipe_price_register, se o modelo final mantiver esse campo como obrigatório
- license_plate
- year_manufacture
- year_model
- fuel_type
- transmission_type
- color
- usage_unit_type
- usage_value
- price

## 9.2 Observação importante

Se os campos FIPE não fizerem parte do MVP funcional real, eles podem:
- permanecer no schema como previstos para evolução futura
- ou ser ajustados no schema final conforme a estratégia técnica adotada

## 9.3 Obrigatórios para publicação prática

Além dos campos acima, recomenda-se:
- ao menos 1 foto
- descrição ou conteúdo mínimo
- contato configurado

---

# 10. Regras de negócio

## RB-001

Cada veículo pertence a um único tenant.

## RB-002

Usuário só acessa dados do tenant ao qual pertence.

## RB-003

A API de placa é uma fonte de apoio, não a fonte definitiva do cadastro.

## RB-004

Campos faltantes da integração devem ser preenchidos manualmente quando necessários.

## RB-005

Veículos só devem ser persistidos na tabela principal quando o cadastro atingir os mínimos obrigatórios.

## RB-006

Veículos `sold` e `hidden` não aparecem no site público.

## RB-007

Veículos `reserved` continuam visíveis com destaque apropriado.

## RB-008

Créditos mensais são consumidos antes dos créditos avulsos.

## RB-009

Toda operação de IA deve gerar baixa de créditos e lançamento no ledger.

## RB-010

Elite é o plano padrão de venda.

## RB-011

O sistema deve verificar se o tenant já possui domínio customizado ativo ou pendente antes de permitir novo processo de configuração de domínio.

## RB-012

Short links devem redirecionar para a página pública canônica do veículo.

## RB-013

Subdomínios reservados não podem ser usados por tenants.

---

# 11. Modelagem recomendada

## 11.1 Tabela principal `tenants`

Representa a loja.

### Campos-base

- id
- owner_id
- slug
- business_name
- document_cnpj
- phone_whatsapp
- email
- address
- config
- plan_tier
- subscription_status
- ai_monthly_credits
- ai_topup_credits
- last_credit_renewal
- created_at
- updated_at

## 11.2 Tabela principal `vehicles`

Representa apenas veículos finais válidos.

### Observação

Pode manter `NOT NULL` em campos obrigatórios, já que o salvamento ocorre apenas ao final do fluxo.

## 11.3 Tabela `credit_ledger`

Registro de movimentação de créditos.

## 11.4 Tabela recomendada `vehicle_plate_queries`

Tabela recomendada para guardar consultas de placa.

### Campos sugeridos

- id
- tenant_id
- plate
- provider
- raw_payload jsonb
- status
- detected_missing_fields jsonb
- created_at
- updated_at

### Objetivo

- auditoria
- debug
- rastreabilidade
- reprocessamento futuro

## 11.5 Tabela recomendada `tenant_domains`

Tabela recomendada para gerenciar domínios customizados.

### Campos sugeridos

- id
- tenant_id
- domain
- status
- verification_method
- verification_token
- verified_at
- last_check_at
- created_at
- updated_at

### Status sugeridos

- `pending`
- `active`
- `failed`
- `disabled`

### Objetivo

- controlar domínio customizado
- impedir duplicidade por tenant
- exibir estado de verificação no painel
- suportar automação futura de onboarding de domínio

## 11.6 Tabela opcional `vehicle_short_links`

Tabela opcional para short links, caso não sejam mantidos diretamente em `vehicles`.

### Campos sugeridos

- id
- vehicle_id
- tenant_id
- short_code
- is_active
- created_at
- updated_at

---

# 12. Requisitos não funcionais

## RNF-001 — Simplicidade

A interface deve ser simples para usuário com baixa maturidade digital.

## RNF-002 — Multi-tenant seguro

O isolamento de dados deve ser garantido.

## RNF-003 — Responsividade

Painel e site público devem funcionar em mobile e desktop.

## RNF-004 — Auditabilidade

Consultas por placa, créditos, domínios e eventos principais devem ser rastreáveis.

## RNF-005 — Performance

Páginas públicas e listagens devem ser rápidas.

## RNF-006 — Portabilidade

A modelagem deve ser compatível com Drizzle ORM e PostgreSQL padrão.

## RNF-007 — Flexibilidade de domínio

A arquitetura deve permitir evolução futura para short domain dedicado sem quebra da estrutura atual.

---

# 13. Epic map

## Epic 1 — Fundação do sistema

- autenticação
- tenant
- layout base
- proteção de rotas
- multi-tenant

## Epic 2 — Cadastro de veículos

- wizard
- validações
- persistência final
- edição
- listagem

## Epic 3 — Integração por placa

- consulta
- parser
- mapeamento
- armazenamento de payload bruto
- tratamento de falhas

## Epic 4 — IA e créditos

- geração de descrição
- templates
- consumo de créditos
- ledger

## Epic 5 — Site público

- página da loja
- página de veículo
- SEO
- CTA de contato

## Epic 6 — Links curtos e QR Codes

- short code
- redirecionamento
- geração de QR
- rastreio

## Epic 7 — Leads

- formulário
- clique WhatsApp
- listagem
- CRM simples

## Epic 8 — XML

- feed por tenant
- atualização automática

## Epic 9 — Domínios e billing

- regras de plano
- domínio customizado
- verificação de domínio existente
- renovação de créditos

---

# 14. User stories principais

## US-001

Como lojista, quero criar minha conta para começar a usar a plataforma.

## US-002

Como lojista, quero cadastrar minha loja com logo, cor e contato para ter um site com minha identidade.

## US-003

Como lojista, quero cadastrar um carro pela placa para economizar tempo.

## US-004

Como lojista, quero revisar os dados vindos da API porque eles podem vir incompletos.

## US-005

Como lojista, quero completar manualmente os campos faltantes para concluir o cadastro.

## US-006

Como lojista, quero gerar uma descrição com IA para anunciar mais rápido.

## US-007

Como lojista, quero gerar um texto de post para divulgar nas redes sociais.

## US-008

Como visitante, quero ver a página do carro e entrar em contato rapidamente.

## US-009

Como lojista, quero receber e organizar leads para acompanhar oportunidades.

## US-010

Como lojista, quero ter um QR Code para colocar no vidro do carro e levar o cliente para a página do veículo.

## US-011

Como lojista, quero que o sistema me informe se já tenho domínio configurado para evitar configuração duplicada.

## US-012

Como lojista, quero que meu estoque seja exportado via XML para evitar recadastro manual.

---

# 15. Fluxos operacionais principais

## Fluxo 1 — Cadastro por placa

1. usuário clica em “novo veículo”
2. escolhe “consultar por placa”
3. informa placa
4. sistema consulta apiplacas
5. sistema salva payload bruto em `vehicle_plate_queries`
6. sistema mapeia campos possíveis
7. sistema mostra resumo do que foi preenchido
8. sistema destaca faltantes
9. usuário completa etapas restantes
10. sistema valida mínimos obrigatórios
11. sistema cria registro final em `vehicles`

## Fluxo 2 — Cadastro manual

1. usuário clica em “novo veículo”
2. escolhe preenchimento manual
3. percorre wizard
4. envia dados
5. sistema valida
6. sistema salva veículo

## Fluxo 3 — Geração de descrição

1. usuário abre veículo salvo
2. clica em gerar descrição
3. sistema verifica saldo
4. gera texto
5. lança crédito no ledger
6. salva resultado no veículo

## Fluxo 4 — Captura de lead

1. visitante acessa site público
2. abre veículo
3. interage com CTA
4. sistema registra formulário ou clique
5. tenant recebe lead ou evento

## Fluxo 5 — QR Code e short link

1. veículo publicado recebe URL pública
2. sistema gera short code
3. sistema gera QR Code
4. lojista baixa QR Code
5. visitante acessa link
6. sistema registra evento
7. redireciona para a página canônica do veículo

## Fluxo 6 — Configuração de domínio

1. usuário acessa área de domínio
2. sistema verifica se o tenant já possui domínio registrado
3. se houver domínio ativo ou pendente, o sistema exibe o estado atual
4. se não houver domínio, o usuário pode iniciar a configuração
5. sistema registra o domínio e status de verificação
6. painel passa a refletir o estado do domínio

---

# 16. Ordem recomendada de implementação

## Fase 1 — Fundação

- auth
- tenant
- layout do painel
- proteção de rotas
- schema base Drizzle
- arquitetura de host/subdomínio

## Fase 2 — Vehicles core

- tabela vehicles
- wizard manual
- listagem
- edição
- upload de fotos

## Fase 3 — Plate integration

- integração apiplacas
- tabela `vehicle_plate_queries`
- parser
- UI de revisão de campos

## Fase 4 — Site público

- páginas da loja
- páginas dos veículos
- CTA de contato
- SEO básico

## Fase 5 — Leads

- formulário
- clique WhatsApp
- listagem
- CRM simples

## Fase 6 — IA e créditos

- geração de descrição
- template de post
- ledger
- saldo por plano

## Fase 7 — QR e short links

- short codes
- redirect
- QR download
- analytics

## Fase 8 — XML e domínios

- feed XML
- regras de plano
- `tenant_domains`
- verificação de domínio existente
- fluxo de domínio customizado

---

# 17. Diretrizes para Drizzle ORM

## Objetivo

Usar Drizzle como camada principal de:
- schema
- migrations
- tipagem
- queries

## Diretrizes

- modelar em PostgreSQL padrão
- evitar acoplamento desnecessário com recursos exclusivos de plataforma
- manter enums apenas em domínios estáveis
- usar `jsonb` para payloads externos e campos flexíveis
- versionar migrations em código
- usar naming consistente desde o início

## Domínios ideais para enum

- plan_tier
- vehicle_status
- vehicle_type
- lead_status
- subscription_status
- credit_operation_type
- domain_status

---

# 18. Fora de escopo inicial

- integração FIPE ativa como parte central do fluxo
- gerador de card promocional
- ERP financeiro completo
- contratos
- app nativo
- integrações profundas com todos os portais
- chatbot avançado
- automações pesadas de CRM
- BI avançado

---

# 19. Critérios de sucesso do MVP

O MVP será considerado bem-sucedido quando:

1. o lojista conseguir cadastrar veículos com facilidade
2. a integração por placa reduzir esforço, mesmo com falhas parciais
3. o site público transmitir confiança
4. leads forem captados corretamente
5. a descrição por IA agregar valor real
6. QR Codes e links curtos forem úteis em contexto físico
7. o fluxo de uso for simples o suficiente para gerar adoção
8. a arquitetura suportar evolução sem retrabalho estrutural sério

---

# 20. Resumo executivo para implementação

O Controle.autos deve ser construído com estas prioridades:

1. **segurança multi-tenant**
2. **cadastro de veículos robusto**
3. **integração por placa com fallback manual**
4. **site público profissional**
5. **captura de leads**
6. **IA com crédito controlado**
7. **QR Code + short links**
8. **configuração de domínio com verificação**
9. **estrutura portável com Drizzle + PostgreSQL**

### Princípio final

> O sistema deve aceitar a realidade imperfeita do dado externo, mas entregar uma experiência simples, confiável e prática para o lojista.
> 

---