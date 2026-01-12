import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { getSupabase } from '../supabase.config';
import { AuthService } from '../auth.service';
import { AuthenticatedRequest } from '../interfaces/authenticated-request.interface';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(private authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'Missing or invalid authorization header',
      );
    }

    const token = authHeader.substring(7);

    try {
      // Verify the JWT token with Supabase
      const supabase = getSupabase();
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser(token);

      if (error || !user) {
        throw new UnauthorizedException('Invalid or expired token');
      }

      console.log('🔐 [AUTH] Supabase user authenticated:', {
        supabaseId: user.id,
        email: user.email,
        provider: user.app_metadata?.provider,
      });

      // Extract Google profile data from user metadata
      const displayName = user.user_metadata?.full_name
        || user.user_metadata?.name
        || user.email?.split('@')[0]
        || 'User';

      const photoUrl = user.user_metadata?.avatar_url
        || user.user_metadata?.picture
        || undefined;

      console.log('👤 [AUTH] Extracted profile data:', {
        displayName,
        photoUrl: photoUrl ? 'present' : 'none',
        providerAccountId: user.user_metadata?.sub || user.id,
      });

      // Sync user with our database
      const localUser = await this.authService.syncSupabaseUser({
        id: user.id,
        email: user.email || '',
        provider: user.app_metadata?.provider || 'google',
        providerAccountId: user.user_metadata?.sub || user.id,
        displayName,
        photoUrl,
      });

      console.log('✅ [AUTH] User synced to local database:', {
        localUserId: localUser.id,
        email: localUser.email,
        displayName: localUser.displayName,
      });

      // Attach user info to request object in the same format as JwtStrategy
      request.user = {
        userId: localUser.id, // Our local database user ID
        email: localUser.email,
      };

      return true;
    } catch (error) {
      console.error('Supabase auth error:', error);
      throw new UnauthorizedException('Token verification failed');
    }
  }
}
