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
  }): Promise<User> {
    // Check if user exists by Supabase ID
    let user = await this.usersService.findByGoogleId(
      supabaseUser.providerAccountId,
    );

    let isNewUser = false;

    if (!user) {
      // Check if user exists by email
      user = await this.usersService.findByEmail(supabaseUser.email);

      if (user) {
        // Link Supabase account to existing user
        const updatedUser = await this.usersService.update(user.id, {
          googleId: supabaseUser.providerAccountId,
        });
        if (!updatedUser) {
          throw new Error('Failed to update user');
        }
        user = updatedUser;
      } else {
        // Create new user
        user = await this.usersService.create({
          googleId: supabaseUser.providerAccountId,
          email: supabaseUser.email,
          displayName: supabaseUser.email.split('@')[0], // Use email prefix as display name
        });
        isNewUser = true;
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
