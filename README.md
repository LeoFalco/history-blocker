# History Blocker

Extensão para Chrome/Edge/Brave que impede sites da sua lista de aparecerem no histórico. Quando você visita um domínio bloqueado (ou um subdomínio dele), a entrada é apagada do histórico na hora.

## Instalar

**Pelo zip:** baixe `history-blocker-<versão>.zip` em [Releases](https://github.com/LeoFalco/history-blocker/releases), descompacte e siga os passos abaixo escolhendo a pasta descompactada.

**Pelo código:**

1. Abra `chrome://extensions` e ative o **Modo do desenvolvedor**.
2. Clique em **Carregar sem compactação** e escolha esta pasta.
3. Clique no ícone da extensão para abrir a página de gerenciamento.

## Uso

- **Bloquear:** digite o domínio (ou cole um link) e clique em **Bloquear**. Se o site já tem visitas no histórico, a extensão mostra quantas são e oferece **Apagar**.
- **Visitados recentemente:** lista os sites dos últimos 7 dias; bloqueie com um clique.
- **Apagar todas as páginas antigas:** aparece quando mais de um site bloqueado ainda tem visitas antigas.
- **Remover:** desbloqueia o site (dá para desfazer pelo aviso que aparece).

## Ainda aparece nas sugestões da barra de endereço?

O Chrome não deixa extensões esconderem sugestões, então:

1. Apague as páginas antigas do site pela página da extensão.
2. Na barra de endereço, selecione a sugestão com as setas e aperte `Shift+Delete` (Mac: `Shift+Fn+Delete`), ou clique no X dela.
3. Ela também pode vir dos favoritos, de uma aba aberta ou, se for pesquisa sugerida, da sua conta Google (apague em myactivity.google.com).

## Limites

- Não é modo anônimo: cookies, cache e o histórico do servidor/provedor não mudam.

## Desenvolvimento

```sh
npm test                       # testes
./scripts/build.sh             # gera dist/history-blocker-<versão>.zip
python3 scripts/make-icons.py  # regera os ícones (precisa do Pillow)
```

Privacidade: veja [PRIVACY.md](PRIVACY.md).

## Licença

MIT
