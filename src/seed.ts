/*
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { config } from 'dotenv';
import { faker } from '@faker-js/faker';

import { Region } from './regions/entities/region.entity';
import { User } from './users/entities/user.entity';
import { Asset } from './assets/entities/asset.entity';
import { Incident } from './incidents/entities/incident.entity';
import { Vulnerability } from './vulnerabilities/entities/vulnerability.entity';
import { SecurityAgent } from './security-agents/entities/security-agent.entity';

import {
  AgentStatus,
  AgentType,
  AssetType,
  Criticality,
  Severity,
  UserRole,
} from './common/enums';
import { District } from './regions/entities/district.entity';

config();

const REGIONS = [
  {
    name: 'Toshkent shahri',
    code: 'TSH',
    districts: [
      'Yunusobod',
      'Chilonzor',
      'Mirzo Ulugbek',
      'Shayxontohur',
      'Olmazor',
      'Uchtepa',
      'Yakkasaroy',
      'Mirobod',
      'Bektemir',
      'Sergeli',
      'Zangiota',
    ],
  },
  {
    name: 'Toshkent viloyati',
    code: 'TO',
    districts: [
      'Angren',
      'Bekobod',
      "Bo'ka",
      "Bo'stonliq",
      'Chinoz',
      "Oqqo'rg'on",
    ],
  },
  // ... boshqa regionlar shunday davom etadi
];

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: [
      Region,
      District,
      User,
      Asset,
      Incident,
      Vulnerability,
      SecurityAgent,
    ],
    synchronize: true,
  });

  await dataSource.initialize();
  console.log('📦 Database initialized');

  const regionRepo = dataSource.getRepository(Region);
  const districtRepo = dataSource.getRepository(District);
  const userRepo = dataSource.getRepository(User);
  const assetRepo = dataSource.getRepository(Asset);
  const incidentRepo = dataSource.getRepository(Incident);
  const vulnRepo = dataSource.getRepository(Vulnerability);
  const agentRepo = dataSource.getRepository(SecurityAgent);

  // ─── Regions + Districts ───────────────────────────────────────
  for (const r of REGIONS) {
    let region = await regionRepo.findOne({ where: { code: r.code } });
    if (!region) {
      region = regionRepo.create({ name: r.name, code: r.code });
      region = await regionRepo.save(region);
      console.log(`✅ Region created: ${r.name}`);
    }

    for (const dName of r.districts) {
      const districtExists = await districtRepo.findOne({
        where: { name: dName, region: { id: region.id } },
      });
      if (!districtExists) {
        const district = districtRepo.create({ name: dName, region });
        await districtRepo.save(district);
      }
    }
  }

  // ─── Admin User ───────────────────────────────────────────────
  const adminExists = await userRepo.findOne({
    where: { email: 'admin@mia-soc.uz' },
  });
  if (!adminExists) {
    const passwordHash = await bcrypt.hash('Admin@123456', 12);
    const admin = userRepo.create({
      fullName: 'SOC Administrator',
      email: 'admin@mia-soc.uz',
      passwordHash,
      role: UserRole.ADMIN,
      department: 'SOC Team',
      isActive: true,
    });
    await userRepo.save(admin);
    console.log('✅ Admin user created');
  }

  // ─── Random Users ─────────────────────────────────────────────
  for (let i = 0; i < 10; i++) {
    const passwordHash = await bcrypt.hash('Password123', 12);
    const user = userRepo.create({
      fullName: faker.person.fullName(),
      email: faker.internet.email(),
      passwordHash,
      role: faker.helpers.arrayElement([
        UserRole.VIEWER,
        UserRole.ADMIN,
        UserRole.ANALYST,
      ]),
      department: faker.commerce.department(),
      isActive: true,
    });
    await userRepo.save(user);
  }
  console.log('✅ Random users created');

  // ─── Assets ──────────────────────────────────────────────────
  const allRegions = await regionRepo.find({ relations: ['districts'] });
  for (let i = 0; i < 20; i++) {
    const region = faker.helpers.arrayElement(allRegions);
    const asset = assetRepo.create({
      assetCode: faker.internet.domainWord(),
      hostname: faker.internet.domainName(),
      ipAddress: faker.internet.ip(),
      macAddress: faker.internet.mac(),
      type: faker.helpers.arrayElement([
        AssetType.SERVER,
        AssetType.WORKSTATION,
        AssetType.CLOUD,
      ]),
      os: faker.system.semver(),
      osVersion: faker.system.semver(),
      criticality: faker.helpers.arrayElement([
        Criticality.LOW,
        Criticality.MEDIUM,
        Criticality.HIGH,
      ]),
      isInternetFacing: faker.datatype.boolean(),
      department: faker.commerce.department(),
      region,
      district,
      riskScore: 0,
    });
    await assetRepo.save(asset);

    // ─── Security Agents for Asset ───────────────────────────
    const agentCount = faker.number.int({ min: 1, max: 3 });
    for (let j = 0; j < agentCount; j++) {
      const agent = agentRepo.create({
        asset,
        type: faker.helpers.arrayElement([
          AgentType.AV,
          AgentType.EDR,
          AgentType.WAF,
        ]),
        status: faker.helpers.arrayElement([
          AgentStatus.ACTIVE,
          AgentStatus.INACTIVE,
        ]),
        version: faker.system.semver(),
        isActive: true,
        lastSeenAt: faker.date.recent(),
      });
      await agentRepo.save(agent);
    }

    // ─── Incidents ─────────────────────────────────────────────
    const incidentCount = faker.number.int({ min: 0, max: 5 });
    for (let k = 0; k < incidentCount; k++) {
      const incident = incidentRepo.create({
        asset,
        title: faker.hacker.phrase(),
        description: faker.lorem.sentence(),
        severity: faker.helpers.arrayElement([
          Severity.LOW,
          Severity.MEDIUM,
          Severity.HIGH,
          Severity.CRITICAL,
        ]),
        mitreTactic: faker.hacker.noun(),
        mitreTechnique: faker.hacker.verb(),
        assignedTo: faker.helpers.arrayElement(await userRepo.find()),
      });
      await incidentRepo.save(incident);
    }

    // ─── Vulnerabilities ───────────────────────────────────────
    const vulnCount = faker.number.int({ min: 0, max: 3 });
    for (let l = 0; l < vulnCount; l++) {
      const vuln = vulnRepo.create({
        asset,
        title: faker.hacker.phrase(),
        description: faker.lorem.sentence(),
        cvssScore: faker.number.float({ min: 0, max: 10 }),
        severity: faker.helpers.arrayElement([
          Severity.LOW,
          Severity.MEDIUM,
          Severity.HIGH,
          Severity.CRITICAL,
        ]),
        patchAvailable: faker.datatype.boolean(),
        exploitAvailable: faker.datatype.boolean(),
      });
      await vulnRepo.save(vuln);
    }
  }

  console.log('\n✅ Seeding complete!\n');
  await dataSource.destroy();
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
*/

import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { faker } from '@faker-js/faker';

import { Region } from './regions/entities/region.entity';
import { District } from './regions/entities/district.entity';
import { User } from './users/entities/user.entity';
import { Asset } from './assets/entities/asset.entity';
import { SecurityAgent } from './security-agents/entities/security-agent.entity';

import { AssetType, Criticality, Severity, UserRole } from './common/enums';

import { UsersService } from './users/users.service';
import { AssetsService } from './assets/assets.service';
import { IncidentsService } from './incidents/incidents.service';
import { VulnerabilitiesService } from './vulnerabilities/vulnerabilities.service';
import { Incident } from './incidents/entities/incident.entity';
import { Vulnerability } from './vulnerabilities/entities/vulnerability.entity';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { RiskScoreCalculator } from './assets/risk-score-calculator.service';
import { AssetOwnership } from './assets/entities/asset-ownership.entity';
import { AssetCompliance } from './assets/entities/asset-compliance.entity';
import { AssetLifecycle } from './assets/entities/asset-lifecycle.entity';

config();

const REGIONS = [
  {
    name: 'Toshkent shahri',
    code: 'TSH',
    districts: ['Yunusobod', 'Chilonzor', 'Mirzo Ulugbek', 'Shayxontohur'],
  },
  {
    name: 'Toshkent viloyati',
    code: 'TO',
    districts: ['Angren', 'Bekobod', "Bo'ka", 'Chinoz'],
  },
];

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: [
      Region,
      District,
      User,
      Asset,
      AssetOwnership,
      AssetCompliance,
      AssetLifecycle,
      SecurityAgent,
      Incident,
      Vulnerability,
    ],
    synchronize: true,
  });

  await dataSource.initialize();
  console.log('📦 Database initialized');

  // Repos
  const regionRepo = dataSource.getRepository(Region);
  const districtRepo = dataSource.getRepository(District);

  // Services (agar constructor DI bilan ishlash kerak bo'lsa, repository-ni berish)
  const userService = new UsersService(dataSource.getRepository(User));
  const riskCalc = new RiskScoreCalculator();
  const eventEmitter = new EventEmitter2();

  const assetService = new AssetsService(
    dataSource.getRepository(Asset),
    dataSource.getRepository(AssetOwnership),
    dataSource.getRepository(AssetCompliance),
    dataSource.getRepository(AssetLifecycle),
    dataSource.getRepository(Vulnerability),
    dataSource.getRepository(Incident),
    riskCalc,
    dataSource,
  );
  const incidentService = new IncidentsService(
    dataSource.getRepository(Incident),
    eventEmitter,
  );
  const vulnService = new VulnerabilitiesService(
    dataSource.getRepository(Vulnerability),
    eventEmitter,
  );
  // ─── Regions + Districts
  for (const r of REGIONS) {
    let region = await regionRepo.findOne({ where: { code: r.code } });
    if (!region) {
      region = regionRepo.create({ name: r.name, code: r.code });
      region = await regionRepo.save(region);
    }

    for (const dName of r.districts) {
      const districtExists = await districtRepo.findOne({
        where: { name: dName, region: { id: region.id } },
      });
      if (!districtExists) {
        const district = districtRepo.create({ name: dName, region });
        await districtRepo.save(district);
      }
    }
  }

  // ─── Admin user
  const adminExists = await userService.findByEmail('admin@mia-soc.uz');
  if (!adminExists) {
    await userService.create({
      fullName: 'SOC Administrator',
      email: 'admin@mia-soc.uz',
      password: 'Admin@123456',
      role: UserRole.ADMIN,
      department: 'SOC Team',
    });
  }

  // ─── Random Users
  for (let i = 0; i < 10; i++) {
    await userService.create({
      fullName: faker.person.fullName(),
      email: faker.internet.email(),
      password: 'Password123',
      role: faker.helpers.arrayElement([UserRole.VIEWER, UserRole.ANALYST]),
      department: faker.commerce.department(),
    });
  }

  const allRegions = await regionRepo.find({ relations: ['districts'] });
  const allUsers = await userService.findAll();

  // ─── Assets + Agents + Incidents + Vulnerabilities
  for (let i = 0; i < 20; i++) {
    const region = faker.helpers.arrayElement(allRegions);
    const asset = await assetService.create({
      assetCode: faker.internet.domainWord(),
      hostname: faker.internet.domainName(),
      ipAddress: faker.internet.ip(),
      macAddress: faker.internet.mac(),
      type: faker.helpers.arrayElement([
        AssetType.SERVER,
        AssetType.WORKSTATION,
      ]),
      os: ' ' + faker.system.semver(),
      osVersion: faker.system.semver(),
      criticality: faker.helpers.arrayElement([
        Criticality.LOW,
        Criticality.MEDIUM,
        Criticality.HIGH,
      ]),
      isInternetFacing: faker.datatype.boolean(),
      department: faker.commerce.department(),
      regionId: region.id,
    });

    /*// Security Agents
                                                        const agentCount = faker.number.int({ min: 1, max: 3 });
                                                        for (let j = 0; j < agentCount; j++) {
                                                          await assetService.addSecurityAgent(asset.id, {
                                                            type: faker.helpers.arrayElement([
                                                              AgentType.AV,
                                                              AgentType.EDR,
                                                              AgentType.WAF,
                                                            ]),
                                                            status: faker.helpers.arrayElement([
                                                              AgentStatus.ACTIVE,
                                                              AgentStatus.INACTIVE,
                                                            ]),
                                                            version: faker.system.semver(),
                                                            isActive: true,
                                                            lastSeenAt: faker.date.recent(),
                                                          });
                                                        }*/

    // Incidents
    const incidentCount = faker.number.int({ min: 0, max: 5 });
    for (let k = 0; k < incidentCount; k++) {
      const randomUser = faker.helpers.arrayElement(allUsers);
      if (!randomUser) continue;

      await incidentService.create({
        assetId: asset.id,
        title: faker.hacker.phrase(),
        description: faker.lorem.sentence(),
        severity: faker.helpers.arrayElement([
          Severity.LOW,
          Severity.MEDIUM,
          Severity.HIGH,
          Severity.CRITICAL,
        ]),
        mitreTactic: faker.hacker.noun(),
        mitreTechnique: faker.hacker.verb(),
        assignedToId: randomUser.id,
      });
    }

    // Vulnerabilities
    const vulnCount = faker.number.int({ min: 0, max: 3 });
    for (let l = 0; l < vulnCount; l++) {
      await vulnService.create({
        assetId: asset.id,
        title: faker.hacker.phrase(),
        description: faker.lorem.sentence(),
        cvssScore: faker.number.float({ min: 0, max: 10 }),
        severity: faker.helpers.arrayElement([
          Severity.LOW,
          Severity.MEDIUM,
          Severity.HIGH,
          Severity.CRITICAL,
        ]),
        patchAvailable: faker.datatype.boolean(),
        exploitAvailable: faker.datatype.boolean(),
      });
    }
  }

  console.log('✅ Seeding complete!');
  await dataSource.destroy();
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
