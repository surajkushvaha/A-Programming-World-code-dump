import { Controller, Get, Render, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request, Response } from 'express';
import { SanitizationService } from 'src/services/sanatizationService.service';

@Controller('')
export class ViewController {
    constructor(private readonly sanatizeService: SanitizationService) { }
    @Get('login')
    @Render('login')
    loginPage(@Req() req: Request,@Res() res: Response) {
        // res.locals.csrfToken = (req as any).csrfToken();

        return {}
        // return { error: this.sanatizeService.sanitize(req.session['error'] || '') };
    }

    @Get('register')
    @Render('register')
    registerPage(@Req() req: Request) {
        return { error: this.sanatizeService.sanitize(req.session['error'] || '') };
    }
    @Get('google')
    @UseGuards(AuthGuard('google'))
    googleAuth() { }

}
