# RetroGames

Aplicação web para gerenciamento e comercialização de jogos eletrônicos, com área do cliente e área administrativa. O sistema utiliza frontend React, API REST em ASP.NET Core e banco de dados MySQL, organizados em camadas para separar interface, controladores, serviços, repositórios e modelos.

## Funcionalidades

### Área do cliente
- Alteração da própria senha (menu "Alterar senha").
- Tela de sinopse do jogo (botão "Mais detalhes").
- Cadastro e autenticação de usuários.
- Consulta ao catálogo e aos detalhes dos jogos.
- Carrinho de compras e consulta de pedidos.
- Sistema de atendimento com vários atendimentos independentes.
- Consulta ao histórico de conversas e envio de mensagens.
- Reabertura automática de atendimentos encerrados quando o cliente envia uma nova mensagem.

### Área administrativa
- Acesso restrito a administradores.
- Gerenciamento de jogos, plataformas e administradores.
- Alteração da própria senha.
- Cadastro, edição e exclusão de jogos com capa, preço, estoque, descrição e sinopse.
- Consulta de pedidos.
- Gerenciamento dos atendimentos, resposta às mensagens e encerramento de conversas.

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Frontend | React 19, Vite, React Router, Axios, CSS e Bootstrap 5 |
| Backend | C#, ASP.NET Core Web API / .NET 10 |
| Persistência | Dapper e MySqlConnector |
| Validação | FluentValidation |
| Banco de dados | MySQL 8 |
| Testes | xUnit e Moq |

## Estrutura do projeto

| Projeto/diretório | Responsabilidade |
|---|---|
| `RetroGames.Model` | Entidades e modelos do sistema |
| `RetroGames.Repository` | Acesso e operações no banco de dados |
| `RetroGames.Services` | Regras de negócio |
| `RetroGames.WebApi.ApiModels` | Modelos de requisição e resposta |
| `RetroGames.WebApi` | Controladores, autenticação, autorização e inicialização da API |
| `RetroGames.WebApi.UnitTests` | Testes automatizados do backend |
| `retrogames.web` | Frontend React |
| `database` | Scripts SQL da estrutura e dos dados |

A solução principal é `RetroGames.sln`.

## Pré-requisitos

- Windows 10 ou superior.
- .NET SDK 10.
- Node.js e npm.
- MySQL Server 8.
- Git.
- Editor de código, como Visual Studio Code ou Visual Studio.

Verifique as versões:

```powershell
dotnet --version
node --version
npm --version
mysql --version
git --version
```

## Banco de dados

O projeto utiliza MySQL 8. O backend acessa o banco por Dapper e MySqlConnector; as consultas ficam nos repositórios e as regras de negócio na camada de serviços.

### Banco de desenvolvimento

O banco utilizado nos testes e na validação em Codespaces foi:

```text
retrogames_codespaces_validacao
```

Ele é separado do banco original `retrogames`. O nome do banco configurado na connection string deve corresponder ao ambiente utilizado.

### Scripts SQL

Na pasta `database`, o relatório técnico identifica os seguintes arquivos para preparar o ambiente de validação:

- `schema_codespaces.sql`: estrutura do banco.
- `dados_codespaces.sql`: dados iniciais.

O arquivo de dados foi preparado sem registros da tabela `tb_usuario`, evitando importar contas de usuários de outro ambiente.

Crie o banco:

```powershell
mysql -u root -p -e "CREATE DATABASE retrogames_codespaces_validacao CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

Importe a estrutura:

```powershell
cmd /c "mysql -u root -p retrogames_codespaces_validacao < database\schema_codespaces.sql"
```

Importe os dados:

```powershell
cmd /c "mysql -u root -p retrogames_codespaces_validacao < database\dados_codespaces.sql"
```

O MySQL solicitará a senha do usuário `root`.

**Atenção:** confira os scripts antes da importação e faça backup de bancos que já contenham dados importantes. O arquivo `database\executar_banco.ps1` contém uma operação de remoção e recriação do banco `retrogames`; não o execute indiscriminadamente, pois pode apagar dados existentes.

O banco armazena informações relacionadas a usuários e perfis, jogos, plataformas, gêneros, condições e capas dos jogos, pedidos, atendimentos e mensagens de atendimento.

### Atendimento: estrutura de dados

O sistema de atendimento utiliza duas tabelas principais:

- `tb_atendimento`: armazena identificador, usuário proprietário, assunto, situação (Aberto ou Encerrado), data de criação e data de atualização.
- `tb_mensagem_atendimento`: armazena identificador da mensagem, atendimento relacionado, usuário remetente, tipo de remetente (Cliente ou Administrador), conteúdo e data de envio.

Um cliente pode possuir vários atendimentos, e cada atendimento mantém seu próprio histórico de mensagens.

### Correção pendente identificada no módulo de compras

Durante uma tentativa de finalizar uma compra, a API registrou:

```text
MySqlConnector.MySqlException:
Table 'retrogames_codespaces_validacao.tb_pedido' doesn't exist
```

A mensagem indica que a API tentou acessar `tb_pedido`, mas essa tabela não foi encontrada no banco `retrogames_codespaces_validacao`. Portanto, a finalização da compra depende de alinhar o esquema do banco com as tabelas esperadas pelo módulo de pedidos.

Para investigar:

```sql
USE retrogames_codespaces_validacao;
SHOW TABLES;
```

Verifique se `tb_pedido` aparece na listagem e se o arquivo `database\schema_codespaces.sql` da versão atual contém sua criação e a estrutura das tabelas relacionadas aos itens do pedido.

**Não crie `tb_pedido` com colunas presumidas.** Os nomes, tipos, chaves primárias e estrangeiras precisam corresponder ao modelo `Pedido` e às consultas utilizadas pelo repositório do projeto. A mensagem de erro confirma a ausência da tabela, mas não revela sua estrutura. Após alinhar o esquema, teste novamente a gravação do pedido, dos itens e a atualização do estoque, conforme a implementação existente.

## Autenticação e autorização

A aplicação utiliza autenticação por sessão com cookie:

```text
retrogames.sessao
```

Os perfis principais são `Cliente` e `Administrador`. A política administrativa do backend é `SomenteAdministrador`. O frontend também protege rotas, mas a autorização efetiva é validada pelo backend.

## Administrador inicial

A API possui um mecanismo de criação do primeiro administrador durante a inicialização. As configurações são fornecidas por variáveis de ambiente:

```text
AdminInicial__Email
AdminInicial__Senha
AdminInicial__Nome
```

O serviço `AutenticacaoService` executa `CriarAdministradorInicialAsync(email, senha, nome)`. O serviço verifica se o e-mail já existe; se existir, não cria outra conta. Caso contrário, cria o usuário com perfil de administrador e armazena a senha usando o mecanismo de hash da autenticação.

Exemplo no PowerShell:

```powershell
$env:AdminInicial__Email = "admin@exemplo.com"
$env:AdminInicial__Senha = "SENHA_FORTE"
$env:AdminInicial__Nome = "Administrador"
```

Use credenciais próprias. Não publique senhas reais no GitHub, no README ou em arquivos versionados.

Depois da criação inicial, administradores podem ser gerenciados pela área:

```text
/admin/administradores
```

O cadastro e o gerenciamento são protegidos por autorização administrativa.

## Executar o backend

Abra o PowerShell na raiz do projeto:

```powershell
Set-Location "C:\caminho\para\RetroGames"
```

Configure a conexão com o MySQL e o administrador inicial:

```powershell
$env:ConnectionStrings__RetroGames = "Server=localhost;Port=3306;Database=retrogames_codespaces_validacao;User ID=root;Password=SENHA_MYSQL;"
$env:AdminInicial__Email = "admin@exemplo.com"
$env:AdminInicial__Senha = "SENHA_ADMIN"
$env:AdminInicial__Nome = "Administrador"
```

Restaure, compile e execute:

```powershell
dotnet restore ".\RetroGames.sln"
dotnet build ".\RetroGames.sln"
dotnet run --project ".\RetroGames.WebApi\RetroGames.WebApi.csproj"
```

A API estará disponível em `http://localhost:5267` e a documentação OpenAPI em `http://localhost:5267/openapi`.

Mantenha o terminal aberto enquanto a API estiver em uso. As variáveis de ambiente configuradas no PowerShell pertencem àquela janela e precisam ser configuradas novamente em uma nova sessão.

## Executar o frontend

Abra uma segunda janela do PowerShell:

```powershell
Set-Location "C:\caminho\para\RetroGames\retrogames.web"
npm.cmd install
npm.cmd run dev
```

O frontend estará disponível em `http://localhost:5173`.

O Vite utiliza um proxy para encaminhar as requisições da rota `/api` para `http://localhost:5267`. Para o funcionamento completo em desenvolvimento, mantenha a API e o frontend em execução:

- API: porta `5267`.
- Frontend: porta `5173`.

Para gerar a versão de produção do frontend:

```powershell
npm.cmd run build
```

O resultado é gerado na pasta `dist`.

## Testes

Execute os testes automatizados da solução:

```powershell
dotnet test ".\RetroGames.sln"
```

O relatório técnico registra uma execução com **62 testes aprovados e nenhum teste reprovado** no ambiente de desenvolvimento utilizado na ocasião. Esse número corresponde à execução documentada e pode mudar conforme novas alterações no projeto.

## Atendimento: funcionamento e rotas

O cliente pode abrir vários atendimentos, consultar conversas anteriores e enviar novas mensagens. Se enviar uma mensagem em um atendimento encerrado, o backend reabre automaticamente o atendimento.

Administradores podem listar atendimentos, consultar o histórico, responder e encerrar conversas. O serviço `IUsuarioAtualService` identifica o usuário autenticado pela sessão, em vez de confiar em um identificador informado pelo frontend.

| Método | Rota | Função |
|---|---|---|
| POST | `/api/Atendimento` | Criar atendimento |
| GET | `/api/Atendimento/meus` | Listar atendimentos do cliente |
| GET | `/api/Atendimento/admin` | Listar atendimentos para administradores |
| GET | `/api/Atendimento/{id}` | Consultar atendimento e mensagens |
| POST | `/api/Atendimento/{id}/mensagens` | Enviar mensagem |
| PATCH | `/api/Atendimento/admin/{id}/encerrar` | Encerrar atendimento |

As rotas administrativas exigem perfil de administrador.

## Endpoints principais

### Autenticação

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/api/Autenticacao/login` | Realiza login |
| POST | `/api/Autenticacao/logout` | Encerra a sessão |
| GET | `/api/Autenticacao/eu` | Consulta a sessão atual |

### Plataformas

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/Plataforma` | Lista plataformas |
| GET | `/api/Plataforma/{id}` | Consulta uma plataforma |
| POST | `/api/Plataforma` | Cadastra uma plataforma |
| PUT | `/api/Plataforma/{id}` | Atualiza uma plataforma |
| DELETE | `/api/Plataforma/{id}` | Exclui uma plataforma |

Consulte o OpenAPI para verificar os demais endpoints, inclusive os relacionados a jogos e pedidos.

## Publicação e hospedagem

O frontend possui configuração para compilação e publicação no GitHub Pages. O projeto também inclui arquivos de preparação para Codespaces:

- `.devcontainer/devcontainer.json`
- `.devcontainer/mysql.compose.yml`
- `.devcontainer/setup-codespaces.sh`
- `.devcontainer/start-codespaces.sh`

É importante distinguir os ambientes:

- **GitHub Pages:** publica arquivos estáticos do frontend. Não executa diretamente uma API ASP.NET Core nem mantém um banco MySQL.
- **GitHub Codespaces:** fornece um ambiente de desenvolvimento para executar a API e o banco durante a utilização do ambiente. Não deve ser tratado automaticamente como hospedagem permanente de produção.
- **Produção:** exige hospedagem própria para API e banco, além de HTTPS, CORS, variáveis de ambiente e políticas de segurança adequadas.

A publicação do frontend não significa que a API e o banco estejam publicados ou disponíveis continuamente.

## Segurança

- Nunca publique senhas ou strings de conexão no GitHub.
- Utilize variáveis de ambiente ou armazenamento seguro para credenciais.
- Não armazene credenciais administrativas diretamente no código.
- Utilize HTTPS em produção.
- Configure corretamente CORS e cookies de autenticação.
- Mantenha o banco de dados protegido.
- Não execute scripts SQL destrutivos sem conferir seu conteúdo.
- Não utilize o banco de testes como banco de produção.
- Faça backups antes de alterações estruturais.

## Execução rápida

A execução local exige MySQL, API e frontend.

1. Inicie o MySQL e confirme que o banco foi criado e populado.
2. Em uma primeira janela do PowerShell, configure as variáveis de ambiente e execute a API:

```powershell
Set-Location "C:\caminho\para\RetroGames"
$env:ConnectionStrings__RetroGames = "Server=localhost;Port=3306;Database=retrogames_codespaces_validacao;User ID=root;Password=SENHA_MYSQL;"
$env:AdminInicial__Email = "admin@exemplo.com"
$env:AdminInicial__Senha = "SENHA_ADMIN"
$env:AdminInicial__Nome = "Administrador"
dotnet run --project ".\RetroGames.WebApi\RetroGames.WebApi.csproj"
```

3. Em uma segunda janela, inicie o frontend:

```powershell
Set-Location "C:\caminho\para\RetroGames\retrogames.web"
npm.cmd install
npm.cmd run dev
```

4. Acesse:
   - Frontend: `http://localhost:5173`
   - API: `http://localhost:5267`
   - OpenAPI: `http://localhost:5267/openapi`

## Revisão antes da publicação

Antes de publicar uma nova versão do README, confira:

1. Se os arquivos SQL citados estão presentes e atualizados.
2. Se o esquema do banco contém todas as tabelas utilizadas pela API, inclusive as do módulo de pedidos.
3. Se as rotas documentadas correspondem à implementação atual.
4. Se os arquivos de Codespaces estão completos e funcionais.
5. Se o workflow do GitHub Pages está atualizado.
6. Se o nome do banco e as variáveis de ambiente correspondem ao ambiente de execução.
7. Se existe hospedagem configurada para a API e o banco de dados em produção.

---

**RetroGames**  
Projeto acadêmico desenvolvido com .NET, React e MySQL.

## Banco já existente: capa e sinopse dos jogos

Quem já tem o banco criado deve executar uma única vez `database/10_capa_sinopse_jogo.sql`. Ele só acrescenta as colunas `ds_sinopse` e `ds_capa` em `tb_jogo`, não apaga dados e pode ser repetido sem problema. Bancos novos criados por `executar_banco.ps1` já recebem essas colunas.
