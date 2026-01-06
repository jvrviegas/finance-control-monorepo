import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { SupabaseAuthGuard } from './guards/supabase-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * Get the current user's profile
   * Syncs the Supabase user with our local database
   */
  @Get('me')
  @UseGuards(SupabaseAuthGuard)
  async getProfile(@Req() req: Request) {
    // req.user is populated by SupabaseAuthGuard
    const supabaseUser = req.user as any;

    // Sync user with our database
    const user = await this.authService.syncSupabaseUser({
      id: supabaseUser.id,
      email: supabaseUser.email,
      provider: supabaseUser.provider,
      providerAccountId: supabaseUser.providerAccountId,
    });

    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      photoUrl: user.photoUrl,
    };
  }
}
