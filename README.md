# ❧ O Saber — Sistema de Gerenciamento e E-commerce Literário

Sistema web completo para gestão e comercialização de obras clássicas, bíblias de estudo, edições históricas e devocionais. A aplicação conta com controle de acesso por perfil (**Leitor/Cliente** e **Administrador**), catálogo interativo, carrinho de compras com cálculo de frete, cupons promocionais, checkout completo com consulta automática de CEP e painel de relatórios gerenciais.

---

##  Funcionalidades Principais

###  Loja & Experiência do Leitor
* **Catálogo Interativo:** Listagem de obras com filtro por título, tradução e categoria, além de indicador visual de disponibilidade em estoque.
* **Carrinho de Compras:** Persistência local (`localStorage`), controle de quantidades respeitando o limite do estoque e barra de progresso para **Frete Grátis** (compras a partir de R$ 200,00).
* **Checkout Completo:**
  * Preenchimento automático de endereço via integração com a API **ViaCEP**.
  * Modalidades de envio (**PAC**, **SEDEX** e **Retirada na Livraria**).
  * Aplicação de cupons de desconto (`SABER10`, `PRIMEIRACOMPRA`, `FRETEGRATIS`).
  * Simulação de pagamento via **PIX** (com 5% de desconto e QR Code/Copia e Cola), **Cartão de Crédito** (parcelamento sem juros) e **Boleto Bancário**.
  * Geração de comprovante/recibo imprimível com código de rastreio e abate automático no estoque.
* **Acompanhamento de Pedidos:** Consulta de histórico de compras e status logístico (`EM_PREPARACAO`, `EM_TRANSITO`, `ENTREGUE`).

###  Painel Administrativo & Gestão
* **Autenticação & Segurança:** Login via **JWT (JSON Web Token)** e criptografia de senhas com **bcrypt**, com proteção de rotas no backend e restrição visual/de acesso no frontend.
* **Módulos CRUD Completos:** Cadastro, listagem, consulta por ID, atualização e exclusão para:
  * Obras & Produtos
  * Categorias (Estantes)
  * Estoque
  * Leitores & Usuários (com validação matemática de CPF)
  * Pedidos e Itens do Pedido
  * Entregas
* **Relatórios Gerenciais (BI):** Dashboard interativo com **Chart.js** exibindo KPIs financeiros (Faturamento Total, Ticket Médio, Categoria Líder), gráfico de evolução do faturamento mensal e vendas por categoria (com modo de simulação histórica).

---

##  Tecnologias Utilizadas

* **Backend:** Node.js, Express, Sequelize ORM, MySQL2, JSON Web Token (`jsonwebtoken`), `bcrypt`, `cors`, `dotenv`.
* **Banco de Dados:** MySQL 8.0 (`db_biblia`).
* **Frontend:** HTML5, CSS3 (design responsivo com identidade visual literária), JavaScript Vanilla (ES6+), Chart.js 4.4 e API ViaCEP.

---

##  Estrutura do Projeto

```text
sistema-o-saber/
├── backend/
│   ├── controller/       # Regras de negócio e endpoints (Auth, Produto, Pedido, etc.)
│   ├── db/               # Configuração de conexão com o MySQL (conn.js)
│   ├── middleware/       # Middleware de validação de token JWT
│   ├── models/           # Modelos Sequelize e associações (rel.js)
│   ├── index.js          # Ponto de entrada da API REST
│   ├── sync.js           # Sincronização das tabelas no banco de dados
│   ├── seed.js           # População inicial de categorias, obras e estoque
│   ├── teste.http        # Coleção de requisições para testes de API
│   └── package.json
├── diagrama/
│   └── BackUp.sql        # Dump completo do banco de dados db_biblia
└── frontend/
    ├── css/              # Folhas de estilo (style.css e style_cad.css)
    ├── html/             # Páginas de catálogo, carrinho, relatórios e CRUDs
    ├── js/               # Lógica de interface, integrações e validações
    └── index.html        # Página inicial e autenticação
```

---

##  Como Executar o Projeto Localmente

### 1. Pré-requisitos
* **Node.js** (v18 ou superior)
* **MySQL Server** (v8.0 ou superior)

### 2. Configuração do Banco de Dados
Crie o banco de dados `db_biblia` no seu MySQL e escolha uma das opções abaixo:

* **Opção A — Restaurar o Backup Pronto (Recomendado):**
  Importe o arquivo `diagrama/BackUp.sql` no MySQL Workbench ou via terminal:
  ```bash
  mysql -u root -p db_biblia < diagrama/BackUp.sql
  ```

* **Opção B — Criar e Popular via Scripts Node:**
  Verifique as credenciais de acesso em `backend/db/conn.js` (padrão: usuário `root`, senha `senai`, banco `db_biblia`) e execute na pasta `backend/`:
  ```bash
  node sync.js
  node seed.js
  ```

### 3. Inicialização do Backend
Acesse a pasta `backend/`, instale as dependências e inicie o servidor:
```bash
cd backend
npm install
npm start
```
A API estará disponível em: `http://localhost:3000`

### 4. Acesso ao Frontend
Abra o arquivo `frontend/index.html` diretamente no navegador ou utilize uma extensão como o **Live Server** (VS Code).

---

##  Contas Pré-cadastradas (via `BackUp.sql`)

Caso tenha importado o arquivo `diagrama/BackUp.sql`, os seguintes perfis já estarão disponíveis na base:

| Perfil | Nome | E-mail |
| :--- | :--- | :--- |
| **Administrador** | Administrador Livraria | `admin@livraria.com` |
| **Cliente** | Maria Santos | `maria.devocional@email.com` |
| **Cliente** | João Ferreira | `joao.leitor@email.com` |

> **Nota:** Você também pode criar novas contas de leitor diretamente pela opção **Criar Conta** no sistema.

---

##  Principais Endpoints da API

| Método | Rota | Acesso | Descrição |
| :--- | :--- | :--- | :--- |
| `POST` | `/login` | Público | Autentica o usuário e retorna o token JWT |
| `POST` | `/usuario` | Público | Cadastra um novo leitor |
| `GET` | `/produtos` | Público | Lista todas as obras do catálogo |
| `GET` | `/categorias` | Público | Lista todas as categorias |
| `GET/POST/PUT/DELETE` | `/produto` e `/produto/:id` | Autenticado | Gestão completa de produtos |
| `GET/POST/PUT/DELETE` | `/estoque` e `/estoque/:id` | Autenticado | Controle de estoque por obra |
| `GET/POST/PUT/DELETE` | `/pedido` e `/pedido/:id` | Autenticado | Registro e gestão de pedidos |
| `GET/POST/PUT/DELETE` | `/itemPedido` e `/itemPedido/:id` | Autenticado | Gestão dos itens vinculados a um pedido |
| `GET/POST/PUT/DELETE` | `/entrega` e `/entrega/:id` | Autenticado | Endereços e status de entrega |
