import { Injectable } from '@nestjs/common';
import { Request, Response } from 'express';
import * as DOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';
@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }

  handleLogin(req:Request,res: Response){
  }
}
