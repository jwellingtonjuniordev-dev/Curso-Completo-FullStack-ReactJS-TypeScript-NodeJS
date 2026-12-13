# 05 · Laboratórios práticos

## Lab 1.1 · Observar pedidos HTTP reais
- **Ferramentas:** navegador (Chrome ou Edge) com DevTools, PowerShell (Windows).
- **Objetivo:** ver com os próprios olhos o pedido e a resposta HTTP, o método, o código de estado e os cabeçalhos.
- **Passos:**
  1. Abrir https://example.com, carregar em F12 → separador *Network* → recarregar (F5).
  2. Clicar no primeiro pedido e identificar: método, código de estado, `content-type`.
  3. Abrir um endereço inexistente (https://example.com/nao-existe) e observar o código devolvido.
  4. No PowerShell: `curl.exe -I https://example.com` e identificar a linha de estado e 3 cabeçalhos.
  5. No PowerShell: `curl.exe -i https://api.github.com/zen` e observar uma resposta de uma API.
- **Entrega:** método, código e `content-type` de cada passo, escritos na conversa.
- **Estado:** por realizar (2026-12-13).
- **Nota de segurança:** não partilhar IPs reais, cookies nem tokens que apareçam nos cabeçalhos.
