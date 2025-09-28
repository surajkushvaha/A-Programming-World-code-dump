import { Module } from '@nestjs/common';
import { SanitizationService } from 'src/services/sanatizationService.service';
import { ViewController } from './view.controller';

@Module({
    imports:[],
    providers:[SanitizationService],
    controllers:[ViewController]
})
export class ViewModule {

}
