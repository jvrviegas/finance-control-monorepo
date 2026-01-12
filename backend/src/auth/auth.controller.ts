import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { SupabaseAuthGuard } from './guards/supabase-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * Get the current user's profile
   * The user is already synced by SupabaseAuthGuard
   */
  @Get('me')
  @UseGuards(SupabaseAuthGuard)
  async getProfile(@Req() req: Request) {
    // req.user is populated by SupabaseAuthGuard with userId and email
    const authenticatedUser = req.user as any;

    console.log('📋 [AUTH CONTROLLER] Fetching user profile for:', {
      userId: authenticatedUser.userId,
      email: authenticatedUser.email,
    });

    // Fetch the full user profile from database
    const user = await this.authService.validateUser(authenticatedUser.userId);

    if (!user) {
      console.error('❌ [AUTH CONTROLLER] User not found in database:', authenticatedUser.userId);
      throw new Error('User not found');
    }

    const profile = {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      photoUrl: user.photoUrl,
    };

    console.log('✅ [AUTH CONTROLLER] Returning user profile:', {
      id: profile.id,
      email: profile.email,
      displayName: profile.displayName,
      hasPhoto: !!profile.photoUrl,
    });

    return profile;
  }
}
