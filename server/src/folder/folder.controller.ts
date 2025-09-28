import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { FolderService } from './folder.service';
import { CreateFolderDto } from './dto/create-folder.dto';
import { UpdateFolderDto } from './dto/update-folder.dto';

@Controller()
export class FolderController {
  constructor(private readonly folderService: FolderService) {}

  @MessagePattern('createFolder')
  create(@Payload() createFolderDto: CreateFolderDto) {
    return this.folderService.create(createFolderDto);
  }

  @MessagePattern('findAllFolder')
  findAll() {
    return this.folderService.findAll();
  }

  @MessagePattern('findOneFolder')
  findOne(@Payload() id: number) {
    return this.folderService.findOne(id);
  }

  @MessagePattern('updateFolder')
  update(@Payload() updateFolderDto: UpdateFolderDto) {
    return this.folderService.update(updateFolderDto.id, updateFolderDto);
  }

  @MessagePattern('removeFolder')
  remove(@Payload() id: number) {
    return this.folderService.remove(id);
  }
}
