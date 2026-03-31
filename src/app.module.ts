import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AssetsModule } from './assets/assets.module';
import { VulnerabilitiesModule } from './vulnerabilities/vulnerabilities.module';
import { IncidentsModule } from './incidents/incidents.module';
import { RegionsModule } from './regions/regions.module';
import { UsersModule } from './users/users.module';
import { SecurityAgentsModule } from './security-agents/security-agents.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from './auth/auth.module';
import { getDatabaseConfig } from './config/database.config';
import { EventEmitterModule } from '@nestjs/event-emitter';

@Module({
  imports: [
    // Config
    ConfigModule.forRoot({ isGlobal: true }),
    EventEmitterModule.forRoot(), // 🔥 muhim

    // Database
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => getDatabaseConfig(config),
    }),

    AuthModule,
    AssetsModule,
    VulnerabilitiesModule,
    IncidentsModule,
    RegionsModule,
    UsersModule,
    DashboardModule,
    SecurityAgentsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
