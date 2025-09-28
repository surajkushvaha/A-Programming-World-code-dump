import { WebSocketGateway, SubscribeMessage, MessageBody } from '@nestjs/websockets';
import { ApiService } from './api.service';
import { CreateApiDto } from './dto/create-api.dto';
import { UpdateApiDto } from './dto/update-api.dto';

@WebSocketGateway()
export class ApiGateway {
  constructor(private readonly apiService: ApiService) {}

  @SubscribeMessage('createApi')
  create(@MessageBody() createApiDto: CreateApiDto) {
    return this.apiService.create(createApiDto);
  }

  @SubscribeMessage('findAllApi')
  findAll() {
    return this.apiService.findAll();
  }

  @SubscribeMessage('findOneApi')
  findOne(@MessageBody() id: number) {
    return this.apiService.findOne(id);
  }

  @SubscribeMessage('updateApi')
  update(@MessageBody() updateApiDto: UpdateApiDto) {
    return this.apiService.update(updateApiDto.id, updateApiDto);
  }

  @SubscribeMessage('removeApi')
  remove(@MessageBody() id: number) {
    return this.apiService.remove(id);
  }
}
