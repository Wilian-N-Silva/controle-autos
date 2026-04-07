# PRD: Melhorar variação das descrições de veículos (Prompt V3)

## Contexto

O prompt `vehicleDescriptionPromptV2` gera descrições repetitivas para os anúncios da **controle.autos**. Quase todas começam com "Conheça o {marca} {modelo}..." e seguem a mesma cadência, independente do veículo. A causa raiz é uma combinação de temperature baixa, ausência de instrução de variação, estrutura de output rígida demais e falta de um "seed" de ângulo por anúncio.

## Objetivo

Garantir que cada descrição gerada soe única, mantendo compliance (não inventar atributos, preço obrigatório, limite de 500 caracteres).

## Mudanças necessárias

### 1. Subir temperature da completion

No `openai.chat.completions.create`, alterar `temperature` de `0.3` para `0.7`.

### 2. Adicionar regra de variação ao system prompt

Incluir no final do system prompt:

```
REGRA DE VARIAÇÃO: Nunca comece o texto com "Conheça". Varie a abertura entre abordagens como: destacar diretamente o diferencial principal, falar com o comprador sobre sua necessidade, abrir com um dado concreto do veículo (ano, km, condição). Cada descrição deve soar única.
```

### 3. Flexibilizar `outputFormat`

Substituir a estrutura numerada (ABERTURA / CORPO / CTA) por uma instrução fluida:

```
Escreva um texto corrido de 3 a 5 frases.
Comece pelo diferencial mais forte segundo Highlight_Priority.
Reforce confiança com dados de 'details' e até 5 itens de 'options'.
Finalize com o preço exato e convite para WhatsApp ou visita.
```

Manter `maxCharacters: 500`, `tone` e `person` como estão.

### 4. Injetar ângulo aleatório na mensagem user

Criar um array de ângulos editoriais e sortear um por chamada:

```typescript
const angles = [
  'Foque na praticidade para o dia a dia.',
  'Foque no custo-benefício.',
  'Foque na segurança e tranquilidade da compra.',
  'Foque na economia de combustível e manutenção.',
  'Comece falando diretamente com quem precisa de um carro confiável.',
];

const randomAngle = angles[Math.floor(Math.random() * angles.length)];
```

Concatenar ao final do conteúdo user: `\n\nÂngulo desta descrição: ${randomAngle}`

### 5. (Opcional) Avaliar troca de modelo

Se o orçamento permitir, testar `gpt-4o` no lugar de `gpt-4o-mini` para ganhar mais variação natural. Caso contrário, os itens 1 a 4 já devem resolver.

## Critérios de aceite

- Gerar 10 descrições para o mesmo veículo e verificar que nenhuma começa igual.
- Nenhuma descrição ultrapassa 500 caracteres.
- Preço sempre aparece formatado (R$ XX.XXX).
- Nenhum atributo inventado (compliance mantido).
