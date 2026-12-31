<div align="center">

<img src="src/assets/img/svgs/weather/partly-day.svg" alt="" width="96">

# Weather Premium

**O clima, com a atmosfera que ele merece.**

Previsão do tempo de qualquer cidade do mundo, em um painel cujo céu muda de acordo com o tempo real do lugar.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![Licença MIT](https://img.shields.io/badge/Licença-MIT-2ea44f?style=for-the-badge)

<!-- Link do site: troque o endereço abaixo e tire esta linha e as setas de comentário
### [Ver o site no ar](https://SEU-SITE.vercel.app)
-->

<img src="docs/images/capa.webp" alt="Painel do Weather Premium no computador mostrando o Rio de Janeiro com 37 graus, céu ensolarado, gráfico das próximas 24 horas, previsão de 5 dias e nascer e pôr do sol" width="100%">

</div>

## Sumário

- [Sobre o projeto](#sobre-o-projeto)
- [Demonstração](#demonstração)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Como rodar no seu computador](#como-rodar-no-seu-computador)
- [Como usar](#como-usar)
- [Como funciona por dentro](#como-funciona-por-dentro)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Segurança e privacidade](#segurança-e-privacidade)
- [Publicar na Vercel](#publicar-na-vercel)
- [Créditos](#créditos)
- [Licença e autor](#licença-e-autor)

## Sobre o projeto

O Weather Premium é um projeto de estudo e portfólio feito com **HTML, CSS e JavaScript puros**, sem framework e sem etapa de build.

A ideia é mostrar o clima de um jeito que dê para sentir antes de ler: se está chovendo em Berlim, chove na tela. Se é noite em Zurique, o céu tem estrelas. Os dados vêm de uma API pública e são reais, inclusive nas imagens desta página.

## Demonstração

<div align="center">
<img src="docs/images/demo.webp" alt="Animação: tela de abertura, busca pelo Rio de Janeiro com sol, busca por Quito com chuva e gráfico de 5 dias" width="880">
</div>

### O céu acompanha o tempo

| Noite limpa em Zurique | Chuva em Berlim | Neve em Bisqueque |
| :---: | :---: | :---: |
| <img src="docs/images/noite.webp" alt="Painel com céu estrelado e lua"> | <img src="docs/images/chuva.webp" alt="Painel com chuva caindo no fundo"> | <img src="docs/images/neve.webp" alt="Painel com flocos de neve no fundo"> |

### Busca, previsão e configurações

<div align="center">
<img src="docs/images/busca.webp" alt="Busca com sugestões de cidades e estados para o texto Paran" width="880">
</div>

| Gráfico de 5 dias | Configurações |
| :---: | :---: |
| <img src="docs/images/previsao-5-dias.webp" alt="Gráfico com as máximas e mínimas de ontem até os próximos 4 dias"> | <img src="docs/images/configuracoes.webp" alt="Janela de configurações com vento, formato de hora, tema, animações e localização"> |

### No celular

| Abertura | Tempo agora | Previsão | Detalhes |
| :---: | :---: | :---: | :---: |
| <img src="docs/images/celular-intro.webp" alt="Tela de abertura no celular" width="200"> | <img src="docs/images/celular-principal.webp" alt="Tempo atual no celular" width="200"> | <img src="docs/images/celular-previsao.webp" alt="Previsão de 5 dias e de 24 horas no celular" width="200"> | <img src="docs/images/celular-detalhes.webp" alt="Cidades salvas e medidores no celular" width="200"> |

## Funcionalidades

**Clima**

- Temperatura, sensação térmica, mínima e máxima do dia
- Previsão das próximas 24 horas em gráfico, com o nascer e o pôr do sol marcados
- Previsão de 5 dias, com gráfico detalhado em uma janela
- Resumo Inteligente: avisos de tempestade, chuva, UV alto, calor, frio, rajadas e ar seco
- Bússola do vento, posição do sol ou da lua, índice UV, umidade e pressão

**Busca e cidades**

- Sugestões de cidades, estados brasileiros e países enquanto você digita, com ou sem acento
- Buscar um país ou estado abre o clima da capital
- Localização do aparelho com um clique
- Cidades favoritas e as 5 mais recentes, com a temperatura de cada uma

**Aparência**

- Fundo animado: raios de sol, folhas, nuvens, neblina, chuva, neve, relâmpagos e estrelas
- Tema de dia ou de noite, automático pela hora da cidade ou escolhido por você
- Layout para celular, tablet, computador e monitor ultrawide
- Unidades em °C ou °F; vento em km/h, m/s ou mph; hora em 24h ou 12h

**Acessibilidade**

- Busca que funciona só com o teclado
- Textos para leitores de tela nos botões, ícones e avisos
- Botão para desligar as animações

## Tecnologias

| Tecnologia | Para que serve aqui |
| --- | --- |
| **HTML5** | Estrutura semântica e janelas com `<dialog>` |
| **CSS3** | Grid, Flexbox, variáveis, efeito de vidro e layout responsivo |
| **JavaScript (ES Modules)** | Toda a lógica, separada em módulos pequenos |
| **Canvas 2D** | Céu animado: chuva, neve, estrelas, folhas e raios de sol |
| **SVG** | Ícones do tempo, gráficos, bússola e medidores |
| **localStorage** | Guarda preferências e cidades no navegador |
| [**Open-Meteo**](https://open-meteo.com/) | Previsão do tempo e busca de cidades, sem chave |
| [**Nominatim / OpenStreetMap**](https://nominatim.org/) | Transforma a localização em nome de cidade |
| [**AOS 2.3.4**](https://michalsnik.github.io/aos/) | Animação de entrada dos cards |
| [**Font Awesome 7.3.0**](https://fontawesome.com/) | Ícones dos botões |
| [**Vercel**](https://vercel.com/) | Hospedagem e headers de segurança |

## Como rodar no seu computador

Não precisa instalar dependências nem criar chave de API. Só é preciso um servidor local, porque o navegador não carrega módulos JavaScript abrindo o arquivo direto.

**1. Baixe o projeto**

```bash
git clone https://github.com/gabrielermogenes/Weather-App-Premium.git
cd Weather-App-Premium
```

**2. Inicie um servidor** (escolha uma opção)

| Opção | O que fazer | Endereço |
| --- | --- | --- |
| VS Code | Instale a extensão **Live Server** e clique em **Go Live** | Abre sozinho |
| Node.js | `npx serve` | `http://localhost:3000` |
| Python | `python -m http.server 5500` | `http://localhost:5500` |

**3. Abra o endereço no navegador** e clique em **Explorar Clima**.

## Como usar

1. **Escolha o lugar.** Permita a localização ou digite uma cidade, estado ou país.
2. **Navegue pelas sugestões.** Use <kbd>↑</kbd> e <kbd>↓</kbd> para escolher, <kbd>Enter</kbd> para abrir e <kbd>Esc</kbd> para fechar.
3. **Salve nos favoritos.** Clique na estrela do topo. A cidade fica no card **Cidades**.
4. **Veja mais dias.** Clique em **Mais detalhes** no card de 5 dias.
5. **Ajuste do seu jeito.** A engrenagem abre as unidades, o tema, as animações e a localização.

### Ver um cenário sem esperar o tempo mudar

Coloque `?cena=` no fim do endereço. Isso muda só o fundo, não os dados:

```
http://localhost:5500/?cena=tempestade
```

Opções: `sol`, `noite`, `nuvens`, `neblina`, `chuva`, `neve` e `tempestade`.

## Como funciona por dentro

```mermaid
flowchart LR
    A[Busca por nome] --> C[Coordenadas da cidade]
    B[Localização do aparelho] --> C
    C --> D[API Open-Meteo]
    D --> E{Resposta válida?}
    E -- sim --> F[Cards e gráficos]
    E -- sim --> G[Céu animado]
    E -- não --> H[Aviso de erro]
```

Alguns problemas que apareceram no caminho e como foram resolvidos:

- **Hora da cidade, não do computador.** Quem está no Brasil e busca Tóquio vê a hora, o tema e o gráfico de Tóquio.
- **Buscas rápidas em sequência.** Cada pedido recebe um número, e só o mais recente pode mudar a tela. Assim uma resposta atrasada não troca a cidade.
- **Nomes em português do Brasil.** A API responde "Moscovo", e o app mostra e aceita "Moscou".
- **Gráfico que se adapta.** Em tela larga as 24 horas cabem inteiras. Em tela menor o gráfico ganha rolagem.
- **Fundo animado leve.** O desfoque dos cards era refeito a cada quadro do céu e ocupava 46% da placa de vídeo em Full HD, em uma RX 580. Agora o canvas não desenha chuva, estrelas e folhas atrás dos cards, o desfoque só liga com o céu parado, e o uso caiu para 9%.
- **Dados salvos corrompidos.** Cada preferência é conferida ao abrir. A que estiver errada volta ao padrão sem perder o resto.

## Estrutura de pastas

```
Weather-App-Premium/
├── index.html               Página única do app
├── vercel.json              Headers de segurança da hospedagem
├── SECURITY-CHECKLIST.md    O que foi feito em segurança
├── docs/images/             Imagens deste README
└── src/
    ├── assets/              Fontes, favicon e ícones SVG
    ├── scripts/
    │   ├── pages/           Início do app e tela de abertura
    │   ├── components/      Um arquivo para cada card, busca, céu e menus
    │   └── services/        APIs, preferências, lugares e códigos do tempo
    └── styles/
        ├── base.css         Fontes e variáveis
        ├── components/      Header, cards, fundo e efeitos
        ├── layouts/         Abertura, conteúdo e versão para computador
        └── vendor/          Reset
```

Por onde começar a ler: [`weather-state.js`](src/scripts/pages/weather-state.js) busca os dados e manda cada card se desenhar.

## Segurança e privacidade

- **Sem cadastro e sem cookies.** O app não tem servidor próprio nem banco de dados.
- **Localização aproximada.** As coordenadas são arredondadas para cerca de 1 km antes de sair do aparelho.
- **Tudo fica com você.** Cidades e preferências são salvas só no seu navegador.
- **Content-Security-Policy.** Só carrega scripts do próprio site e do cdnjs, e só conversa com as APIs usadas.
- **Respostas conferidas.** Os dados da API são validados antes de aparecer na página.

A lista completa está em [SECURITY-CHECKLIST.md](SECURITY-CHECKLIST.md).

## Publicar na Vercel

1. Na Vercel, clique em **Add New → Project** e importe este repositório.
2. Em **Framework Preset**, escolha **Other**. Não precisa de comando de build.
3. Clique em **Deploy**. Os headers do [`vercel.json`](vercel.json) entram sozinhos.

## Créditos

- Dados do tempo por [Open-Meteo](https://open-meteo.com/)
- Nomes dos lugares por [© colaboradores do OpenStreetMap](https://www.openstreetmap.org/copyright)

## Licença e autor

Distribuído sob a licença [MIT](LICENSE).

Feito por **Gabriel Ermogenes**: [github.com/gabrielermogenes](https://github.com/gabrielermogenes)
