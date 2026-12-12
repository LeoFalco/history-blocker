# History Blocker

Extensão para Chrome/Edge/Brave que impede sites da sua lista de aparecerem no histórico. Quando você visita um domínio bloqueado (ou um subdomínio dele), a entrada é apagada do histórico na hora.

## Instalar

1. Abra `chrome://extensions` e ative o **Modo do desenvolvedor**.
2. Clique em **Carregar sem compactação** e escolha esta pasta.
3. Em **Detalhes → Opções da extensão**, coloque um domínio por linha e salve.

## Limites

- Só afeta visitas feitas depois de o domínio entrar na lista; o histórico antigo continua lá.
- Não é modo anônimo: cookies, cache e o histórico do servidor/provedor não mudam.

## Teste

```sh
npm test
```

## Licença

MIT
