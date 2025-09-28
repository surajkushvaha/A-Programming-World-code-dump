import { Module } from '@nestjs/common';
import { ApiService } from './api.service';
import { ApiGateway } from './api.gateway';

@Module({
  providers: [ApiGateway, ApiService],
})
export class ApiModule {}
