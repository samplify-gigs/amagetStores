import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';

import type { Response } from 'express';

import { AuthService } from './auth.service';
import {
  registerSchema,
  loginSchema,
  type RegisterDto,
  type LoginDto,
  googleLoginSchema,
  type GoogleLoginDto,
  resetPasswordSchema,
  type ResetPasswordDto,
  forgotPasswordSchema,
  type ForgotPasswordDto,
  type VerifyEmailDto,
  verifyEmailSchema,
  type ResendVerificationDto,
  resendVerificationSchema,
} from '../../zod/zod.auth';

import { ZodValidationPipe } from '../../zod/zod.validation';
import {
  type AuthenticatedRequest,
  JwtAuthGuard,
} from '../AuthGuards/authgard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMe(@Req() req: AuthenticatedRequest) {
    const userId = req.user!.sub;
    console.log('user id:', userId);
    return this.authService.findMe(userId);
  }

  @Post('register')
  async register(
    @Body(new ZodValidationPipe(registerSchema))
    body: RegisterDto,
  ) {
    console.log('register details:', body);
    const result = await this.authService.register(body);

    return {
      message: 'Registration successful',
      user: result.user,
    };
  }

  @Post('login')
  async login(
    @Body(new ZodValidationPipe(loginSchema))
    body: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.login(body);

    response.cookie('access_token', result.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    return {
      message: 'Login successful',
      user: result.user,
    };
  }

  //verify email for new users

  @Post('verify-email')
  async verifyEmail(
    @Body(new ZodValidationPipe(verifyEmailSchema))
    body: VerifyEmailDto,
  ) {
    return this.authService.verifyEmail(body.token);
  }

  //resend verifcation link

  @Post('resend-verification')
  async resendVerification(
    @Body(new ZodValidationPipe(resendVerificationSchema))
    body: ResendVerificationDto,
  ) {
    return this.authService.resendVerification(body.email);
  }
  //google direct login
  @Post('google')
  async googleLogin(
    @Body(new ZodValidationPipe(googleLoginSchema))
    body: GoogleLoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.googleLogin(body);

    response.cookie('access_token', result.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    return {
      message: 'Google authentication successful',
      user: result.user,
    };
  }

  @Post('forgot-password')
  async forgotPassword(
    @Body(new ZodValidationPipe(forgotPasswordSchema))
    body: ForgotPasswordDto,
  ) {
    console.log('email:', body);
    return this.authService.forgotPassword(body.email);
  }

  @Post('reset-password')
  async resetPassword(
    @Body(new ZodValidationPipe(resetPasswordSchema))
    body: ResetPasswordDto,
  ) {
    console.log('email:', body);
    return this.authService.resetPassword(body);
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return {
      message: 'Logged out successfully',
    };
  }
}
