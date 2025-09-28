import { Module } from '@nestjs/common';
import { JwtStrategyService } from './jwt-strategy.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from './jwt-auth.guard';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/entity/user.entity';
import { GoogleStrategyService } from './google-strategy.service';
import { AuthService } from 'src/auth/auth.service';
@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
      imports: [],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { expiresIn: configService.get('SHORT_EXPIRATION') },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [JwtStrategyService, ConfigService, JwtAuthGuard,GoogleStrategyService,AuthService],
})
export class JwtStrategyModule {}
