# Curso-30JS-Conversor-Moedas

Projeto Conversor de Moedas do #30ProjetosJavaScript

## Sobre

Aplicação web responsiva em HTML5, CSS3 e JavaScript Vanilla para converter valores entre moedas com taxas de câmbio atualizadas via API pública.

## Funcionalidades

- Entrada numérica com validação (não aceita valores negativos)
- Seleção de moeda de origem e destino (BRL, USD, EUR, GBP e outras)
- Consumo assíncrono da [ExchangeRate-API](https://www.exchangerate-api.com/) com `fetch` e `async/await`
- Conversão sob demanda (botão) e automática ao alterar valor ou moedas
- Botão para inverter origem e destino
- Resultado formatado por locale de cada moeda

## Como usar

1. Abra o arquivo `index.html` no navegador, ou sirva a pasta com um servidor local.
2. Digite o valor a converter.
3. Escolha as moedas de origem e destino.
4. Clique em **Converter** (ou altere os campos para atualizar automaticamente).
5. Use o botão de setas para inverter as moedas.


## Estrutura

```
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── app.js
└── README.md
```

## API

Endpoint utilizado:

```
https://api.exchangerate-api.com/v4/latest/{MOEDA_BASE}
```

Não é necessária chave de API para o endpoint gratuito `v4`.
