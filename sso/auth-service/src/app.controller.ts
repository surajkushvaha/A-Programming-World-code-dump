import { Controller, Get, Render, Req, Res } from '@nestjs/common';
import { AppService } from './app.service';
import { Request, Response } from 'express';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}
  // @Get('login')
  // login(@Req() req:Request, @Res() res:Response) {
  //   return res.redirect('login/email')
  // }

  // @Get('login/email')
  // @Render('email')
  // loginEmail(@Req() req:Request, @Res() res:Response){}

  // @Get('login/password')
  // @Render('password')
  // loginPassword(){

  // }

  @Get('')
  @Render('index')
  getHomePage() {
    return { message: 'Hello World!' };
  }

  //load login page
  // This endpoint is used to load the login page
  // @Get('login')
  // getLoginPage(@Res() res:Response) {
  //   return res.sendFile('../pages/login.html');
  // }
}
