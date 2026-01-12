import { Injectable, CanActivate, ExecutionContext, Inject, forwardRef } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import { getSupabase } from '../../auth/supabase.config';
import { AuthService } from '../../auth/auth.service';

@Injectable()
export class WsAuthGuard implements CanActivate {
  constructor(
    @Inject(forwardRef(() => AuthService))
    private authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const client = context.switchToWs().getClient();
      const token = client.handshake?.auth?.token || client.handshake?.headers?.authorization?.replace('Bearer ', '');

      if (!token) {
        throw new WsException('Missing authentication token');
      }

      // Verify the JWT token with Supabase
      const supabase = getSupabase();
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser(token);

      if (error || !user) {
        throw new WsException('Invalid or expired token');
      }

      // Extract Google profile data from user metadata
      const displayName = user.user_metadata?.full_name
        || user.user_metadata?.name
        || user.email?.split('@')[0]
        || 'User';

      const photoUrl = user.user_metadata?.avatar_url
        || user.user_metadata?.picture
        || undefined;

      // Sync user with our database
      const localUser = await this.authService.syncSupabaseUser({
        id: user.id,
        email: user.email || '',
        provider: user.app_metadata?.provider || 'google',
        providerAccountId: user.user_metadata?.sub || user.id,
        displayName,
        photoUrl,
      });

      // Attach user info to client
      client.userId = localUser.id;
      client.email = localUser.email;
      client.user = {
        userId: localUser.id,
        email: localUser.email,
      };

      return true;
    } catch (error) {
      throw new WsException('Authentication failed');
    }
  }
}
