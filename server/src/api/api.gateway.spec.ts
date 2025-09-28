import { Test, TestingModule } from '@nestjs/testing';
import { ApiGateway } from './api.gateway';
import { ApiService } from './api.service';

describe('ApiGateway', () => {
  let gateway: ApiGateway;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ApiGateway, ApiService],
    }).compile();

    gateway = module.get<ApiGateway>(ApiGateway);
  });

  it('should be defined', () => {
    expect(gateway).toBeDefined();
  });
});
