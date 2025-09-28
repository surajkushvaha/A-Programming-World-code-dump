import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { SessionsModule } from './sessions/sessions.module';
import { JwtStrategyModule } from './jwt-strategy/jwt-strategy.module';
import { PostgresModule } from './databases/postgres.module';
import * as Joi from 'joi';
import { ConfigModule } from '@nestjs/config';
import { OrganizationModule } from './organization/organization.module';
import { ViewModule } from './view/view.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validationSchema: Joi.object({
        JWT_SECRET: Joi.string().required(),
        POSTGRES_HOST: Joi.string().required(),
        POSTGRES_PORT: Joi.number().required(),
        POSTGRES_USER: Joi.string().required(),
        POSTGRES_PASSWORD: Joi.string().required(),
        POSTGRES_DB: Joi.string().required(),
      }),
    }),
    AuthModule,
    UsersModule,
    SessionsModule,
    JwtStrategyModule,
    PostgresModule,
    OrganizationModule,
    ViewModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
