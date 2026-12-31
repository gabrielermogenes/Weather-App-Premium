# Checklist de segurança

Revisão feita em 31/12/2026, na branch `security/hardening`.

O Weather Premium roda só no navegador: não tem servidor, banco de dados, login, cookies, uploads nem chaves de API.

## O que foi feito

- [x] **Dados da API conferidos.** A previsão só é aceita com números e datas (`checkWeather`, em `weather-api.js`).
- [x] **XSS.** Horário e direção do vento são conferidos antes de entrar no HTML. Nomes de cidade entram como texto.
- [x] **Privacidade.** A localização é arredondada para cerca de 1 km antes de ser enviada ou salva, e não aparece nas mensagens de erro.
- [x] **Dados salvos no navegador.** Cada preferência é conferida ao abrir. A que estiver errada volta ao padrão.
- [x] **Parâmetro `?cena=`.** Só aceita os nomes da lista.
- [x] **Busca.** Até 80 letras. Cada pedido às APIs desiste depois de 10 segundos.
- [x] **Content-Security-Policy.** Fica no `index.html` e lista de onde a página pode carregar scripts, estilos e dados.
- [x] **Bibliotecas externas.** Versão fixa e assinatura (SRI) conferida em cada arquivo do cdnjs.
- [x] **Segredos.** Nenhum encontrado no código nem no histórico. O `.gitignore` impede enviar `.env` e chaves por engano.

## Ao mudar o projeto

- **API nova:** adicionar o endereço em `connect-src`, na CSP do `index.html`. Sem isso o navegador bloqueia.
- **Biblioteca nova:** usar versão fixa, com `integrity` e `crossorigin`.
- **Texto que vem de fora:** usar `textContent`. Usar `innerHTML` só com números ou textos do próprio código.
- **API com chave:** a chave nunca entra no JavaScript da página. Ela precisa ficar em um servidor.

## Ao publicar

- [ ] Usar HTTPS e redirecionar o HTTP.
- [ ] Configurar estes headers na hospedagem:

```
Content-Security-Policy: frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(self), camera=(), microphone=()
Strict-Transport-Security: max-age=300
```

- [ ] Aumentar o `max-age` aos poucos, depois de confirmar que tudo funciona em HTTPS.

## Rotina

- [ ] Verificação em duas etapas ativa no GitHub e na hospedagem.
- [ ] Commits enviados ao GitHub, como cópia de segurança.
- [ ] A cada poucos meses, conferir se AOS e Font Awesome têm aviso de segurança em <https://osv.dev>.
