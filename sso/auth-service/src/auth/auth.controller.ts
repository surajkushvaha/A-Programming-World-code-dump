import { ResponseDTO } from './../constants/common.interface';
import { Controller, Post, Body, Req, Res, Get, Render, UseGuards, UnauthorizedException } from '@nestjs/common';
import { AUTH_ENDPOINTS } from '../constants/endpoints';
import { AuthService } from './auth.service';
import { CheckUserEmailDTO, LoginDTO, SignupDTO } from './auth.dto';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Request, Response } from 'express';
import * as DOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';
import { SanitizationService } from 'src/services/sanatizationService.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('api/auth')
export class AuthController {
    constructor(private readonly authservice: AuthService, private readonly sanatizeService: SanitizationService) { }

    // /**
    //  * @description Handles user signup
    //  * @param dto - Signup data transfer object
    //  * @returns ResponseDTO - Response containing success status and error code if any
    //  */
    // @ApiOperation({ summary: 'User Signup' })
    // @ApiResponse({
    //     status: 201,
    //     description: 'User successfully signed up',
    // })
    // @ApiBody({
    //     type: SignupDTO,
    //     description: 'User signup data',
    // })
    // @Post(AUTH_ENDPOINTS.SIGNUP)
    // signup(@Body() dto: SignupDTO) {
    //     return this.authservice.signup(dto);
    // }

    // @Post(AUTH_ENDPOINTS.LOGIN)
    // login(@Req() req:Request,@Res() res:Response ) {
    //     return this.authservice.login(req,res);
    //  }

    //  @Post(AUTH_ENDPOINTS.VALIDATE_LOGIN_EMAIL)
    // validateLoginEmail(@Body() dto: CheckUserEmailDTO,@Req() req:Request,@Res() res:Response ) {
    //     return this.authservice.validateLoginEmail(dto,req,res);
    // }

    // @Post(AUTH_ENDPOINTS.IS_USER_EXIST)
    // isUserExist(@Body() dto: CheckUserEmailDTO) { 
    //     return this.authservice.isUserExist(dto);
    // }

  
    @Post('login')
    async login(@Body() dto: LoginDTO, @Req() req, @Res() res: Response) {
        try {
            const { token } = await this.authservice.login(dto);
            res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
            res.redirect('/dashboard');
        } catch (err) {
            // req.session['error'] = 'Invalid credentials';
            console.error('hello world i am error', err);
            ( req.session as any ).flash = { type: 'error', message: 'Invalid credentials' };

            res.redirect('/login');
        }
    }

    @Post('register')
    async register(@Body() dto: SignupDTO, @Res() res: Response, @Req() req: Request) {
        try {
            await this.authservice.register(dto);
            res.redirect('/login');
        } catch (err) {
            req.session['error'] = 'Registration failed';
            res.redirect('/register');
        }
    }

   
    @Get('google/callback')
    @UseGuards(AuthGuard('google'))
    googleAuthRedirect(@Req() req: Request, @Res() res: Response) {
        const token = req.user?.['token'];
        res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
        res.redirect('/auth/dashboard');
    }

    @Post('saml/callback')
    @UseGuards(AuthGuard('saml'))
    samlAuthRedirect(@Req() req: Request, @Res() res: Response) {
        const token = req.user?.['token'];
        res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
        res.redirect('/auth/dashboard');
    }

    @Get('dashboard')
    @UseGuards(AuthGuard('jwt'))
    @Render('dashboard')
    dashboard(@Req() req: Request) {
        return { user: req.user };
    }

    @Get('logout')
    logout(@Req() req: Request, @Res() res: Response) {
        req.logout((err) => {
            if (err) throw new UnauthorizedException();
            res.clearCookie('token');
            res.redirect('/auth/login');
        });
    }
}
