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

      // Sync user with our database
      const localUser = await this.authService.syncSupabaseUser({
        id: user.id,
        email: user.email || '',
        provider: user.app_metadata?.provider || 'google',
        providerAccountId: user.user_metadata?.sub || user.id,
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
