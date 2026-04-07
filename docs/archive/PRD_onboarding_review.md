# PRD — Onboarding Enxuto de Unidade

## Objetivo
Redesenhar o onboarding para manter o cadastro inicial extremamente simples e transferir os dados operacionais para um fluxo curto, focado em:

- criar a primeira **unidade**
- preparar dados para assinatura/cobrança
- configurar a comunicação básica da vitrine
- levar o usuário rapidamente ao cadastro do primeiro veículo
- deixar terreno preparado para múltiplas unidades por usuário

A direção do produto continua alinhada com:
- estrutura multi-loja por usuário
- captura de leads por WhatsApp direto ou formulário
- ativação centrada no cadastro do primeiro veículo
- vitrine com subdomínio no plano de entrada e domínio próprio como benefício/upsell conforme plano :contentReference[oaicite:0]{index=0} :contentReference[oaicite:1]{index=1} :contentReference[oaicite:2]{index=2}

---

## Princípios
- O cadastro inicial deve ter apenas **e-mail e senha**
- O onboarding deve ser **curto**
- O onboarding deve priorizar **ativação**, não completude
- O sistema deve permitir que um mesmo usuário cadastre **quantas unidades/lojas quiser**
- **Cada unidade deve obrigatoriamente ter seu próprio CNPJ**
- O restante das informações deve ser coletado depois em **“Complete seu cadastro”**

---

## Regras de negócio

### Estrutura de conta
- Um usuário pode possuir múltiplas unidades
- Cada unidade é uma entidade própria dentro do sistema
- Cada unidade deve possuir:
  - nome
  - CNPJ único
  - endereço
  - canais de contato próprios
  - configuração própria de vitrine e leads

### CNPJ
- O CNPJ é obrigatório no onboarding da unidade
- Não deve ser permitido criar unidade sem CNPJ
- Não deve ser permitido reutilizar o mesmo CNPJ em mais de uma unidade
- O CNPJ da unidade deve ser tratado como dado estrutural para:
  - cobrança/assinatura
  - identificação da unidade
  - base cadastral


### Planos e domínio
- No **trial** e no **plano Start**, a unidade opera com subdomínio
- Nesses casos, domínio próprio deve aparecer como **upsell contextual**
- O texto da interface deve informar que o domínio pode ser configurado depois nas configurações
- Deve existir espaço reservado para um link da central de ajuda explicando:
  - o que é domínio próprio
  - como funciona
  - como solicitar
  - em quais condições está disponível

A estratégia de produto e pricing atual já diferencia subdomínio no plano de entrada e domínio próprio em planos superiores/upsell.

---

## Escopo do onboarding

### Cadastro inicial
Fora do onboarding:
- e-mail
- senha

### Onboarding
Dentro do onboarding:
- dados do usuário
- dados da unidade
- comunicação da unidade
- identidade visual opcional
- questionário rápido opcional
- ativação com incentivo para cadastrar o primeiro veículo

---

## Fluxo do onboarding

### Passo 1 — Dados do usuário
**Campos**
- nome
- WhatsApp

**Objetivo**
- permitir comunicação em caso de suporte e operação

**Observações**
- não usar checkbox
- o WhatsApp do usuário não deve ser reaproveitado automaticamente como WhatsApp da unidade

---

### Passo 2 — Dados da unidade
**Campos**
- nome da unidade
- CNPJ
- CEP
- endereço com busca via ViaCEP
- número
- complemento

**Objetivo**
- criar a unidade no sistema
- estruturar a base para assinatura/cobrança
- separar claramente dados do usuário de dados da unidade

---

### Passo 3 — Comunicação da unidade
**Campos**
- URL da vitrine em subdomínio (nomedaloja.controle.autos)
- WhatsApp da unidade
- e-mail da unidade

**Texto de ajuda**
- informar que o domínio próprio poderá ser configurado depois nas configurações

**Objetivo**
- definir a identidade pública mínima da unidade
- configurar canal de recebimento de leads
- preparar a operação comercial básica da vitrine

---

### Passo 4 — Identidade visual
**Campos**
- logotipo
- cor principal

**Regras**
- passo opcional
- deve existir ação clara para “fazer depois”

**Objetivo**
- personalizar rapidamente a vitrine
- aumentar percepção de profissionalismo sem travar ativação

A modelagem já prevê dados de identidade visual como `logo_url` e `primary_color`.

---

### Passo 5 — Questionário rápido
**Status**
- opcional
- pode pular

**Campos**
- como conheceu a Controle.autos?
  - Google
  - Instagram
  - Facebook
  - YouTube
  - indicação de amigo
  - outro
- quais plataformas usa hoje?
  - nenhuma
  - OLX
  - Webmotors
  - iCarros
  - Mercado Livre
  - Kavak
  - outro

**Objetivo**
- alimentar inteligência comercial e marketing
- entender contexto do cliente sem bloquear ativação

---

### Passo 6 — Ativação
**Mensagem**
- informar que o usuário ganhou:
  - 1 crédito de IA
  - 3 consultas de placa para cadastrar o primeiro veículo

**CTAs**
- cadastrar veículo agora
- fazer depois

**Objetivo**
- transformar onboarding em ativação real
- empurrar o usuário para o primeiro cadastro de veículo

A ativação centrada no primeiro veículo está alinhada com o roadmap atual, que já tem wizard completo de cadastro e reforça onboarding voltado a uso real. :contentReference[oaicite:6]{index=6} :contentReference[oaicite:7]{index=7}

---

## Complete seu cadastro
Após o onboarding principal, o painel deve exibir um bloco persistente chamado **“Complete seu cadastro”**.

Esse bloco deve concentrar informações não essenciais para o primeiro acesso, mas importantes para enriquecer a unidade e sua vitrine.

### Exemplos de itens para depois
- redes sociais
- descrição institucional da unidade
- domínio próprio
- configurações adicionais de branding
- informações complementares de contato
- conteúdos e links públicos adicionais

### Regras
- esse bloco não deve impedir uso do sistema
- deve funcionar como checklist evolutivo
- deve ajudar o usuário a melhorar a unidade gradualmente

---

## Domínio próprio como upsell
### Regras de exibição
Se a unidade estiver em:
- plano Start

então:
- mostrar subdomínio como padrão
- mostrar domínio próprio como upsell
- exibir texto educativo curto
- reservar link para central de ajuda

### Conteúdo do texto educativo
- a unidade já pode operar normalmente com subdomínio
- domínio próprio é uma melhoria opcional e/ou dependente de plano
- o usuário pode entender melhor pela central de ajuda

---

## Central de ajuda
Deve ser prevista uma central de ajuda para apoiar:
- onboarding
- configuração da unidade
- domínio próprio
- publicação da vitrine
- cadastro de veículos
- upsells e dúvidas operacionais

### Requisitos imediatos
- reservar espaço para links da central de ajuda no onboarding e configurações
- especialmente nos pontos:
  - domínio próprio
  - comunicação da vitrine
  - cadastro de veículo

### Requisitos futuros
Ao criar o painel administrativo no futuro, deve existir um módulo para gerir essas páginas de ajuda sem depender de alteração manual no código.

---

## Painel administrativo futuro
Ao projetar o painel administrativo, considerar dois módulos separados:

### 1. Operação comercial
- clientes
- unidades
- planos
- trials
- cobranças
- upsells
- status de ativação

### 2. Conteúdo de suporte
- central de ajuda
- criação de páginas
- edição de texto
- publicação de artigos
- organização por categorias/temas

### Requisito mínimo do CMS
- suporte a edição de texto
- suporte mínimo a **Markdown**
- publicação sem necessidade de deploy manual
- possibilidade de evoluir depois para editor mais avançado

---

## Fora de escopo agora
- domínio próprio configurável dentro do onboarding
- redes sociais como passo obrigatório
- editor avançado de central de ajuda
- automações complexas de nurture
- qualquer expansão do CRM comercial dentro deste PRD

---

## Critérios de sucesso
O fluxo será considerado correto quando:
- o usuário conseguir terminar o onboarding rapidamente
- a primeira unidade for criada com sucesso
- a unidade tiver CNPJ obrigatório e único
- a comunicação básica da vitrine estiver configurada
- o usuário for levado ao cadastro do primeiro veículo
- o restante dos dados ficar organizado em “Complete seu cadastro”
- domínio próprio aparecer como upsell contextual em trial/start
- a distinção entre CRM e CMS ficar explícita nas definições do produto

---

## Observações finais
- usar **unidade** como conceito de produto e modelagem
- permitir múltiplas unidades por usuário desde a concepção do fluxo
- manter o onboarding curto
- manter foco em ativação
- preparar o painel administrativo futuro para gestão de conteúdo da central de ajuda sem confundir isso com CRM