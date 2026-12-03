# Calculadora V1 EcoSped

Página web que calcula o valor de `V1` do arquivo `EcoSped.ini`, usado para ajustar o valor do inventário do SPED ao valor da contabilidade, conforme o manual "Configuração do arquivo EcoSped.ini".

Tudo roda no navegador. Nenhum valor é enviado para fora da página.

## Como funciona

O manual do Ecosped manda dividir o valor da contabilidade pelo valor do inventário gerado e usar o resultado completo em `V1`:

```
V1 = valor da contabilidade ÷ inventário gerado com V1=1
```

Exemplo do manual: 950.000,00 ÷ 1.500.000,00 = `0,6333333333333333`.

Se o SPED foi gerado com um V1 diferente de 1, informe esse valor em "Mais opções". A conta passa a ser:

```
V1 = valor da contabilidade × V1 usado ao gerar ÷ inventário gerado
```

A divisão usa números inteiros de precisão arbitrária (`BigInt`), sem erro de ponto flutuante, e entrega 16 dígitos significativos, como a calculadora do Windows.

## Como usar

1. No `EcoSped.ini`, deixe `V1=1` e `VQ=1` na seção `[EMPRESA]`.
2. Salve, reinicie o Ecosped, gere o SPED e anote o valor do inventário.
3. Abra `index.html`, informe o valor gerado e o valor da contabilidade.
4. Copie o valor de V1, troque o `X` da linha `V1=X` no INI, salve e reinicie o Ecosped.
5. Gere o SPED de novo e confira se o inventário saiu igual ao da contabilidade.

Use a vírgula como separador decimal e todos os dígitos do V1.

## Rodar localmente

Não precisa instalar nada. Abra o `index.html` no navegador.

As fontes (IBM Plex) vêm do Google Fonts. Sem internet, a página usa as fontes do sistema.

## Testes

Requer Node.js 18 ou mais novo.

```
npm test
```

Os testes cobrem o exemplo do manual, o caso real de 19.630.017,68 para 1.051.794,86, o uso de um V1 anterior, os formatos de número e as entradas inválidas.

## Publicar no GitHub Pages

1. Envie os arquivos para um repositório no GitHub.
2. Em Settings > Pages, escolha "Deploy from a branch", a branch `main` e a pasta `/ (root)`.
3. O site fica disponível em `https://<usuario>.github.io/<repositorio>/`.

## Arquivos

| Arquivo | Conteúdo |
| --- | --- |
| `index.html` | Estrutura da página |
| `styles.css` | Estilos, com tema claro e escuro |
| `core.js` | Cálculo do V1, sem dependência do navegador |
| `app.js` | Interface, cópia para a área de transferência e histórico |
| `test/core.test.js` | Testes do cálculo |

## Observações

- O histórico fica no `localStorage` do navegador onde foi salvo e não é compartilhado entre computadores.
- O parâmetro `VQ` não é alterado pela calculadora e fica sempre como `VQ=1` no bloco copiado.
- O repositório não inclui licença. Adicione a que preferir.
