# <img src="assets/icon-readme.png" width="32" height="32" alt=""> Marginal

Um jogo satírico para o navegador. Vais a pé, a padaria está quase a fechar, e o passeio é dos carros estacionados, dos sinais da câmara/junta e de quem o desenhou.

![Uma mulher com um cão, presa entre o sinal de boas-vindas da câmara e um carro vermelho coroado, tudo em cima do passeio](docs/images/opening.png)

![Uma criança desce para a estrada para contornar um carro estacionado no passeio](docs/images/around.gif)

**[Joga aqui](https://hugoguh.github.io/marginal/)**, em português ou inglês, com teclado ou no telemóvel.

[Read this in English](README.md)

## Porquê

A sátira nasce de uma frustração do dia a dia: o autor vive nos Açores, onde este é um problema permanente.

No jogo podes ser onze pessoas na mesma rua. Cada uma tem uma largura real: a passagem que serve a uma é uma parede para outra. Aqui, uma cadeira de rodas tem 66 cm e um carrinho de gémeos 72 cm.

## O que se pode fazer

| | |
|---|---|
| **Coroar** | Coroa o carro. Não estraga nada, acalma e carrega o teu poder. |
| **Poder** | Um por personagem: xixi ácido, uma dentada de metal, uma carta de 412 páginas. |
| **Ligar** | Polícia ou câmara. Podem atender, vir, e estacionar no passeio. |
| **Favor** | Uma vez por rua: um primo muito forte ou o Capitão Passadeira. |
| **Entrar** | Onde uma casa ocupa o passeio todo, entra por uma porta e sai pela outra. O Pai Natal prefere a chaminé. |
| **Vista abismo** | A rua como ela é quando o passeio acaba. |

| | |
|---|---|
| ![O sinal de boas-vindas da câmara ocupa quase todo o passeio](docs/images/sign.png) | ![Uma passadeira que acaba num lugar de estacionamento, com um carro](docs/images/crossing.png) |
| O sinal de boas-vindas da câmara deixa 88 cm. | Podes atravessar aqui. Não podes é chegar. |

![Vista abismo: uma mulher em cadeira de rodas diante de um sinal da câmara que avisa que há um sinal à frente](docs/images/ahead.png)

## No teu telemóvel

- **iPhone ou iPad:** abre o jogo no Safari, toca em **Partilhar** e depois em **Adicionar ao ecrã principal**.
- **Android:** abre-o no Chrome, toca no menu **⋮** e depois em **Adicionar ao ecrã principal**. O Chrome pode chamar-lhe **Instalar**. Seja como for, é um atalho para esta página: não vem de nenhuma loja de aplicações.

Em ambos os casos, o jogo precisa de ligação à internet para abrir.

## Experimentar no computador

`npm start`, e depois abre <http://localhost:8000>. Não há nada para instalar nem compilar. `npm test` corre os testes. Os detalhes técnicos estão no [README em inglês](README.md).

## Como está feito

JavaScript simples, em módulos, e three.js, sem compilação. As regras do jogo não sabem nada de imagens, som ou palavras, por isso os testes conseguem jogá-lo. Cada personagem é um só ficheiro. Vê [como o código está organizado](docs/ARCHITECTURE.md) e [como acrescentar uma personagem](docs/ADD_A_CHARACTER.md) (em inglês).

## Obrigado

A Carlos Drummond de Andrade, cujo poema de 1928, *No meio do caminho*, só tinha uma pedra. Em sua honra, há uma pedra em cada rua do jogo.

A maior parte das ideias foi trabalhada em conjunto com os filhos do autor.

## A seguir

Uma ida para a escola a sério, com uma rua só dela. Depois, outras terras: talvez o Porto primeiro.

## A tua cidade

A tua cidade tem o mesmo problema? Leva o jogo para lá. As casas, os slogans, o brasão e os montes estão numa só pasta, e [este guia](docs/CHANGE_THE_CITY.md) (em inglês) mostra como fazer a tua.

## Ficção

A vila e quem lá anda são inventados, e os cartazes são uma paródia, sem ligação à Visit Azores nem a qualquer outra entidade de turismo. Algumas piadas apoiam-se em regras de trânsito portuguesas reais, mas nada disto é aconselhamento.

## Licença

Código: MIT. Tipos de letra e three.js: ver [CREDITS.md](CREDITS.md).
