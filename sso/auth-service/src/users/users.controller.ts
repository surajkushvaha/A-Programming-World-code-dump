import { Controller, Get, Body, Post } from '@nestjs/common';
import { USER_ENDPOINTS } from '../constants/endpoints';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly userService:UsersService) {}
  @Get(USER_ENDPOINTS.PROFILE)
  getProfile() {}

  @Post(USER_ENDPOINTS.SETTINGS)
  updateSettings(@Body() dto: any) {
  }

  @Post(USER_ENDPOINTS.SECURITY)
  updateSecurity(@Body() dto: any) {}
}
