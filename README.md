# SOC Asset Management API
**Ministry of Internal Affairs — Security Operations Center**

NestJS + PostgreSQL + Redis | MVP v1.0

---

## ⚡ Quick Start (5 daqiqa)

### 1. Fayllarni nusxalash
```bash
cp .env.example .env
# .env ichidagi parollarni o'zgartiring
```

### 2. Docker bilan ishga tushirish
```bash
docker-compose up -d
```

### 3. Seed (viloyatlar + admin user)
```bash
npm install
npx ts-node src/database/seed.ts
```

### 4. API tayyor!
- **API:** http://localhost:3000/api/v1
- **Swagger:** http://localhost:3000/api/docs

---

## 🔐 Default Login
```
Email:    admin@mia-soc.uz
Password: Admin@123456
```

---

## 📁 Loyiha Strukturasi

```
src/
├── auth/              → JWT login, refresh, guards
├── assets/            → CRUD, Risk Score, Stats
│   └── risk/          → RiskScoreCalculator
├── vulnerabilities/   → CVE, CVSS, patch tracking
├── incidents/         → Hodisalar, MITRE ATT&CK
├── regions/           → Viloyat + Tuman
├── users/             → SOC users, RBAC
├── security-agents/   → EDR/AV/WAF status
├── dashboard/         → Overview aggregations
├── common/            → Enums, Guards, Decorators
└── database/          → seed.ts, migrations/
```

---

## 🌐 API Endpoints

| Method | Endpoint                          | Ruxsat         |
|--------|-----------------------------------|----------------|
| POST   | /api/v1/auth/login                | Public         |
| POST   | /api/v1/auth/refresh              | Public         |
| GET    | /api/v1/assets                    | All roles      |
| POST   | /api/v1/assets                    | Admin, Analyst |
| PATCH  | /api/v1/assets/:id                | Admin, Analyst |
| DELETE | /api/v1/assets/:id                | Admin only     |
| GET    | /api/v1/assets/stats/overview     | All roles      |
| GET    | /api/v1/assets/stats/by-region    | All roles      |
| POST   | /api/v1/assets/:id/recalculate-risk | Admin, Analyst |
| GET    | /api/v1/vulnerabilities           | All roles      |
| POST   | /api/v1/vulnerabilities           | Admin, Analyst |
| GET    | /api/v1/incidents                 | All roles      |
| POST   | /api/v1/incidents                 | Admin, Analyst |
| GET    | /api/v1/regions                   | All roles      |
| GET    | /api/v1/dashboard/overview        | All roles      |
| GET    | /api/v1/users                     | Admin, Analyst |
| POST   | /api/v1/users                     | Admin only     |

---

## ⚠️ Risk Score Formula

| Omil                        | Ball |
|-----------------------------|------|
| EDR agent yo'q              | +25  |
| AV agent yo'q               | +15  |
| Internet-facing             | +15  |
| Critical zaiflik (open)     | +20  |
| High zaiflik (open)         | +10  |
| Exploit mavjud              | +10  |
| Yamoqlanmagan patch         | +5   |
| **Jami max**                | **100** |

Risk darajalari:
- 🔴 **Critical:** 80–100
- 🟠 **High:** 60–79
- 🟡 **Medium:** 30–59
- 🟢 **Low:** 0–29

---

## 🗃️ Ma'lumotlar bazasi

| Jadval             | Maqsad                        |
|--------------------|-------------------------------|
| assets             | Barcha aktivlar               |
| vulnerabilities    | CVE/CVSS zaifliklar           |
| incidents          | Hodisalar + MITRE ATT&CK      |
| regions            | 14 viloyat                    |
| districts          | Tumanlar                      |
| users              | SOC xodimlari                 |
| security_agents    | EDR/AV/WAF agentlar           |

---

## 🛠️ Local Development (Docker siz)

```bash
npm install
# .env da DB_HOST=localhost qiling
npm run start:dev
```

---

## 📦 Dependencies

- `@nestjs/*` — framework
- `typeorm` + `pg` — PostgreSQL ORM
- `passport-jwt` — JWT auth
- `bcrypt` — parol hashing
- `class-validator` — DTO validation
- `@nestjs/swagger` — Swagger UI


-----------------------------------------------------------------------
<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
