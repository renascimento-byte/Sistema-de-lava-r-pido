# VeloxCar — Auto Detailing Premium

Sistema de gestão de agendamentos para estética automotiva, desenvolvido com **Spring Boot 3**, **MongoDB Atlas** e **Thymeleaf**.

---

## ✅ Requisitos

- Java 17+
- Maven 3.6+ *(ou use o `mvnw` incluso)*
- [MongoDB Atlas](https://www.mongodb.com/atlas) — conta gratuita funciona
- IntelliJ IDEA *(Community ou Ultimate)*

---

## ⚙️ Configuração do Banco de Dados

Antes de rodar, edite o arquivo:

```
estetica-automotiva/src/main/resources/application.properties
```

Substitua a linha `spring.data.mongodb.uri` pela URI do **seu** cluster Atlas:

```properties
spring.data.mongodb.uri=mongodb+srv://<usuario>:<senha>@<cluster>.mongodb.net/estetica_automotiva?retryWrites=true&w=majority&connectTimeoutMS=10000&serverSelectionTimeoutMS=10000
spring.data.mongodb.database=estetica_automotiva
```

> ⚠️ O nome do banco no final da URI **deve ser** `estetica_automotiva` — não troque por outro nome.

---

## ▶️ Como rodar no IntelliJ IDEA

### Abrindo o projeto

1. Abra o IntelliJ IDEA
2. Na tela inicial, clique em **Open**
3. Navegue até a pasta do projeto e selecione a pasta **`estetica-automotiva`** *(a que contém o `pom.xml`)*
4. Clique em **OK** → IntelliJ detecta o Maven automaticamente e baixa as dependências

> Se aparecer um banner *"Maven build scripts found"*, clique em **Load Maven Project**.

---

### Rodando a aplicação

**Opção 1 — Pelo painel Maven (recomendado):**

1. Abra a aba **Maven** no canto direito da tela *(ícone `m`)*
2. Expanda: `estetica-automotiva` → `Plugins` → `spring-boot`
3. Dê **duplo clique** em **`spring-boot:run`**

**Opção 2 — Pela classe principal:**

1. Abra o arquivo:
   ```
   src/main/java/com/estetica/EsteticaAutomotivaApplication.java
   ```
2. Clique na **seta verde** (▶) ao lado da declaração da classe
3. Selecione **Run 'EsteticaAutomotivaApplication'**

**Opção 3 — Pelo Terminal integrado** (`Alt+F12`):

```bash
mvn spring-boot:run
```

---

### Indicador de sucesso no console

Quando o projeto iniciar corretamente, você verá no console do IntelliJ:

```
Started EsteticaAutomotivaApplication in X.XXX seconds
Tomcat started on port(s): 8080
```

> Se aparecer `Graceful shutdown complete` logo após iniciar, verifique a URI do MongoDB no `application.properties` — o banco na URI deve ser `estetica_automotiva`.

---

## 🌐 Acessando o sistema

Com o servidor rodando, abra no navegador:

```
http://localhost:8080
```

---

## 🔑 Credenciais padrão

Criadas automaticamente na primeira execução:

| Perfil  | E-mail                   | Senha        |
|---------|--------------------------|--------------|
| Gestor  | `gestor@estetica.com`    | `gestor123`  |
| Cliente | `cliente@teste.com`      | `cliente123` |

---

## 🛑 Parando o servidor

- Clique no botão **Stop** (⏹) na barra de ferramentas do IntelliJ, ou
- No terminal integrado: `Ctrl+C`

---

## 📁 Estrutura do projeto

```
estetica-automotiva/
├── src/main/java/com/estetica/
│   ├── config/          # SecurityConfig, DataInitializer
│   ├── controller/      # AuthController, AgendamentoController, GestorController, ClienteController
│   ├── model/           # Cliente, Gestor, Agendamento, Servico
│   ├── repository/      # Interfaces MongoRepository
│   ├── service/         # Regras de negócio
│   └── utils/           # MongoConfig
├── src/main/resources/
│   ├── templates/       # Templates Thymeleaf (HTML)
│   ├── static/
│   │   ├── css/style.css
│   │   └── js/app.js
│   └── application.properties
└── pom.xml
```

---

## 🐛 Problemas comuns

| Problema | Causa | Solução |
|----------|-------|---------|
| `Graceful shutdown complete` ao iniciar | URI do MongoDB incorreta | Verificar `application.properties` — banco na URI deve ser `estetica_automotiva` |
| Erro 400 ao submeter formulário | Token CSRF ausente ou campo inválido | Já corrigido na versão atual |
| Horários não aparecem no agendamento | Endpoint AJAX bloqueado ou JS com erro | Verificar console do navegador (F12) |
| `mvn não reconhecido` no terminal | Maven não instalado no PATH | Usar `./mvnw spring-boot:run` no lugar |
| Porta 8080 já em uso | Outro processo usando a porta | Parar o processo ou mudar `server.port` no `application.properties` |

---

## 🛠️ Tecnologias

- **Java 17** + **Spring Boot 3**
- **Spring Security 6** — autenticação por sessão, CSRF, BCrypt
- **Spring Data MongoDB** — repositórios reativos
- **Thymeleaf 3** + **Bootstrap 5.3**
- **Lucide Icons** + **Syne / DM Sans** (Google Fonts)
- **MongoDB Atlas** — banco NoSQL em nuvem
