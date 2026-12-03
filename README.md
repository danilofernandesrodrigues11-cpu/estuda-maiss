# ESTUDA+ — Plataforma de estudos

Projeto web em português, responsivo e preparado para GitHub Pages. Inclui login demonstrativo, disciplinas, cadastro de conteúdos, painel de desempenho e geração de questões com IA.

## 1. Publicar o site no GitHub Pages

1. Crie um repositório no GitHub, por exemplo `estuda-mais`.
2. Envie para a raiz do repositório os arquivos `index.html`, `style.css`, `app.js` e `config.js`.
3. Abra **Settings → Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione `main` e `/ (root)` e salve.
6. Aguarde a publicação. O GitHub mostrará o endereço do site.

## 2. Configurar a inteligência artificial (necessário para gerar questões)

O GitHub Pages hospeda apenas arquivos estáticos. Por segurança, a chave da OpenAI **não pode** ser colocada no JavaScript, no HTML ou no repositório. Este projeto usa um pequeno serviço Cloudflare Worker como intermediário.

1. Crie uma conta na Cloudflare e instale o Wrangler (ou use o terminal Cloudflare).
2. Entre na pasta `worker`.
3. Execute `npx wrangler secret put OPENAI_API_KEY` e cole sua chave da API OpenAI. Não compartilhe essa chave.
4. (Opcional) Defina o modelo: `npx wrangler secret put OPENAI_MODEL` e informe `gpt-4.1-mini`.
5. Configure `ALLOWED_ORIGIN` como o endereço exato do seu GitHub Pages, por exemplo `https://SEU-USUARIO.github.io`. Isso limita chamadas vindas de outros sites.
6. Publique com `npx wrangler deploy`.
7. Copie o endereço `https://...workers.dev` gerado.
8. Abra `config.js` e substitua `https://SEU-WORKER.workers.dev` pelo endereço real do Worker. Envie a alteração ao GitHub.

A API OpenAI é cobrada separadamente conforme o uso e os preços vigentes. O site não oferece créditos gratuitos nem acesso ilimitado à IA.

## 3. Como usar

- Entre com usuário e senha compostos apenas por números.
- O protótipo cria o perfil localmente no navegador.
- Acesse **Meus conteúdos**, escolha a disciplina, informe um título e cole o material estudado.
- Acesse **Praticar questões**, selecione a disciplina, quantidade e dificuldade e gere as questões.
- Responda e corrija para registrar o resultado em **Meu desempenho**.

## Limitações importantes desta versão

- **Login demonstrativo:** usuário e senha não são validados em um servidor. O perfil e os materiais ficam no `localStorage` do navegador/dispositivo. Não use para dados pessoais ou escolares reais.
- **Sem sincronização entre dispositivos:** os dados deste protótipo não são compartilhados entre alunos, professores ou responsáveis.
- **Sem painel administrativo real:** cadastro de turmas, professores, responsáveis e permissões ainda não está implementado.
- **IA:** requer chave e conta com faturamento habilitado na API OpenAI, além do Worker configurado.
- **Imagem:** a capa utiliza uma imagem remota do Unsplash; para funcionamento totalmente independente, baixe uma imagem com licença adequada e hospede-a no próprio repositório.

## Estrutura

```text
/
├── index.html
├── style.css
├── app.js
├── config.js
├── README.md
└── worker/
    ├── wrangler.toml
    └── src/
        └── index.js
```
