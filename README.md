# ⛓️ DevLinks

Hub de links pessoal (estilo Linktree) com API REST, autenticação JWT, painel admin, página pública de perfil, temas e contagem de cliques.

## Stack

- **Node.js** + **Express** — servidor e API REST
- **SQLite** (better-sqlite3) — banco de dados
- **JWT** (jsonwebtoken) — autenticação
- **bcrypt** — hash de senhas

## Funcionalidades

- ✅ Cadastro e login com JWT
- ✅ Painel admin para gerenciar links
- ✅ Página pública de perfil (ex: `/username`)
- ✅ 8 temas visuais
- ✅ Contagem de cliques com logs
- ✅ Estatísticas detalhadas
- ✅ Drag & drop para reordenar links
- ✅ Ativar/desativar links
- ✅ Design responsivo

## Instalação

```bash
# Clonar o repositório
git clone https://github.com/joaosousa51/devlinks.git
cd devlinks

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env .env.local  # edite conforme necessário

# (Opcional) Popular com dados de exemplo
npm run seed

# Iniciar o servidor
npm start
```

O servidor roda em `http://localhost:3000`

## Usuário Demo

Após rodar `npm run seed`:
- **Login:** `demo`
- **Senha:** `123456`
- **Perfil público:** `http://localhost:3000/demo`

## API Endpoints

### Auth
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/auth/register` | Criar conta |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Dados do usuário logado |

### Links
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/links` | Listar links do usuário |
| POST | `/api/links` | Criar link |
| PUT | `/api/links/:id` | Editar link |
| DELETE | `/api/links/:id` | Remover link |
| PUT | `/api/links/reorder/batch` | Reordenar links |
| POST | `/api/links/:id/click` | Registrar clique |
| GET | `/api/links/stats/overview` | Estatísticas |

### Perfil
| Método | Rota | Descrição |
|--------|------|-----------|
| PUT | `/api/profile` | Atualizar perfil |
| GET | `/api/profile/:username` | Perfil público |
| GET | `/api/profile/themes/list` | Listar temas |

## Temas Disponíveis

`default` · `dark` · `ocean` · `forest` · `sunset` · `neon` · `minimal` · `retro`

## Estrutura do Projeto

```
devlinks/
├── src/
│   ├── server.js            # Entry point
│   ├── seed.js              # Script de seed
│   ├── models/
│   │   └── database.js      # SQLite setup & schema
│   ├── middleware/
│   │   └── auth.js          # JWT middleware
│   ├── routes/
│   │   ├── auth.js          # Rotas de autenticação
│   │   ├── links.js         # CRUD de links
│   │   ├── profile.js       # Perfil e temas
│   │   └── pages.js         # Páginas HTML
│   ├── views/
│   │   ├── home.html        # Landing page
│   │   ├── login.html       # Página de login
│   │   ├── register.html    # Página de registro
│   │   ├── 404.html         # Página 404
│   │   ├── admin/
│   │   │   └── dashboard.html
│   │   └── public/
│   │       └── profile.html
│   └── public/
│       ├── css/style.css    # Estilos + temas
│       └── js/api.js        # API helper
├── .env
├── .gitignore
├── package.json
└── README.md
```

## Licença

MIT
