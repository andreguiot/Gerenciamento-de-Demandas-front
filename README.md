# Alocc | Gestão de demandas jurídicas

Frontend em React e TypeScript. Use Node.js 20 a partir de 20.19, Node.js 22 a partir de 22.13, ou Node.js 24 ou superior, com npm.

```sh
npm ci
npm run dev
```

O frontend roda em `http://localhost:5173` e usa a API local em `http://localhost:3000` por padrão. Para mudar o endereço da API, copie `.env.example` para `.env.local` e ajuste `VITE_API_URL`. Essa variável é pública no bundle do frontend.

Para exibir e preencher a senha das três contas de demonstração, configure `VITE_DEMO_PASSWORD` no `.env.local` com a senha usada no seed local do backend. Essa opção é exclusiva do servidor de desenvolvimento e a senha fica visível para quem abrir a página nele.

Execute `npm run lint` para verificar o código e `npm run build` para verificar os tipos e gerar a versão de produção.
