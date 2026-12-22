# Projeto Pontiac Firebird 1970

Site do projeto de restauração do Pontiac Firebird 1970, em parceria com a Buligon Estética Automotiva.

- `index.html`: tela de entrada. "Ver o projeto" abre as referências de montagem, abertas a todos.
- `painel/`: painel do projeto. Com a senha do proprietário, mostra a linha do tempo, as despesas e a ficha técnica; com `?ref`, só as referências.
- `dados/`: pacotes de dados. `dono.json` e `buligon.json` são cifrados (AES-GCM, chave derivada da senha por PBKDF2); `publico.json` tem só as referências.
- `m/`: fotos e vídeos abertos. `p/`: comprovantes, contratos e documentos, cifrados.

Os dados são atualizados pelo Claude a partir do painel de trabalho.
