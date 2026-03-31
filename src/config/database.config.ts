import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Asset } from '../assets/entities/asset.entity';
import { Vulnerability } from '../vulnerabilities/entities/vulnerability.entity';
import { Incident } from '../incidents/entities/incident.entity';
import { Region } from '../regions/entities/region.entity';
import { District } from '../regions/entities/district.entity';
import { User } from '../users/entities/user.entity';
import { SecurityAgent } from '../security-agents/entities/security-agent.entity';
import { AssetOwnership } from '../assets/entities/asset-ownership.entity';
import { AssetCompliance } from '../assets/entities/asset-compliance.entity';
import { AssetLifecycle } from '../assets/entities/asset-lifecycle.entity';

export const getDatabaseConfig = (
  config: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: config.get('DB_HOST'),
  port: config.get<number>('DB_PORT'),
  username: config.get<string>('DB_USER'),
  password: config.get<string>('DB_PASSWORD'),
  database: config.get<string>('DB_NAME'),
  autoLoadEntities: true,
  entities: [
    Asset,
    Vulnerability,
    Incident,
    Region,
    District,
    User,
    SecurityAgent,
    AssetOwnership,
    AssetCompliance,
    AssetLifecycle,
  ],
  migrations: ['dist/database/migrations/!*.js'],
  migrationsRun: false,
  synchronize: config.get('NODE_ENV') !== 'production', // dev only!
  logging: config.get('NODE_ENV') === 'development',
});
