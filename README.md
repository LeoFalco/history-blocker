# History Blocker

Extensão para Chrome/Edge/Brave que impede sites da sua lista de aparecerem no histórico. Quando você visita um domínio bloqueado (ou um subdomínio dele), a entrada é apagada do histórico na hora.

## Instalar

1. Abra `chrome://extensions` e ative o **Modo do desenvolvedor**.
2. Clique em **Carregar sem compactação** e escolha esta pasta.
3. Clique no ícone da extensão para abrir a página de gerenciamento.

## Uso

- **Bloquear:** digite o domínio (ou cole um link) e clique em **Bloquear**. As visitas antigas do site também são apagadas.
- **Visitados recentemente:** lista os sites dos últimos 7 dias; bloqueie com um clique.
- **Apagar visitas antigas de todos:** limpa de novo o histórico de todos os sites da lista.
- **Remover:** desbloqueia o site (dá para desfazer pelo aviso que aparece).

## Limites

- Não é modo anônimo: cookies, cache e o histórico do servidor/provedor não mudam.

## Teste

```sh
npm test
```

## Licença

MIT
