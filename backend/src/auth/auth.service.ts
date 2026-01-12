import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { WorkspacesService } from '../workspaces/workspaces.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    @Inject(forwardRef(() => WorkspacesService))
    private workspacesService: WorkspacesService,
  ) {}

  /**
   * Syncs a Supabase user with our local database
   * Called when a user authenticates through Supabase
   */
  async syncSupabaseUser(supabaseUser: {
    id: string;
    email: string;
    provider: string;
    providerAccountId: string;
    displayName: string;
    photoUrl?: string;
  }): Promise<User> {
    console.log('🔍 [AUTH SERVICE] Syncing user with provider account ID:', supabaseUser.providerAccountId);

    // Check if user exists by Supabase ID
    let user = await this.usersService.findByGoogleId(
      supabaseUser.providerAccountId,
    );

    let isNewUser = false;

    if (!user) {
      console.log('❌ [AUTH SERVICE] User not found by Google ID, checking email:', supabaseUser.email);

      // Check if user exists by email
      user = await this.usersService.findByEmail(supabaseUser.email);

      if (user) {
        console.log('📎 [AUTH SERVICE] Found existing user by email, linking accounts:', {
          userId: user.id,
          existingName: user.displayName,
          newName: supabaseUser.displayName,
        });

        // Link Supabase account to existing user and update profile
        const updatedUser = await this.usersService.update(user.id, {
          googleId: supabaseUser.providerAccountId,
          displayName: supabaseUser.displayName,
          photoUrl: supabaseUser.photoUrl,
        });
        if (!updatedUser) {
          throw new Error('Failed to update user');
        }
        user = updatedUser;
        console.log('✅ [AUTH SERVICE] Linked and updated user profile');
      } else {
        console.log('🆕 [AUTH SERVICE] Creating new user:', {
          email: supabaseUser.email,
          displayName: supabaseUser.displayName,
        });

        // Create new user
        user = await this.usersService.create({
          googleId: supabaseUser.providerAccountId,
          email: supabaseUser.email,
          displayName: supabaseUser.displayName,
          photoUrl: supabaseUser.photoUrl,
        });
        isNewUser = true;
        console.log('✅ [AUTH SERVICE] New user created:', user.id);
      }
    } else {
      console.log('✓ [AUTH SERVICE] Found existing user, updating profile:', {
        userId: user.id,
        currentName: user.displayName,
        newName: supabaseUser.displayName,
      });

      // User exists - update profile information on each sign-in
      const updatedUser = await this.usersService.update(user.id, {
        displayName: supabaseUser.displayName,
        photoUrl: supabaseUser.photoUrl,
      });
      if (updatedUser) {
        user = updatedUser;
        console.log('✅ [AUTH SERVICE] Profile updated successfully');
      }
    }

    // Ensure user has at least one workspace
    const userWorkspaces = await this.workspacesService.findAll(user.id);
    if (userWorkspaces.length === 0) {
      const defaultWorkspace = await this.workspacesService.create(
        {
          name: 'Personal',
          currency: 'USD',
        },
        user.id,
      );

      // Set as default workspace
      await this.usersService.update(user.id, {
        defaultWorkspaceId: defaultWorkspace.id,
      });
      
      // Refresh user object
      const updatedUser = await this.usersService.findById(user.id);
      if (updatedUser) {
        user = updatedUser;
      }
    }

    return user;
  }

  async validateUser(userId: string): Promise<User | null> {
    return this.usersService.findById(userId);
  }
}
