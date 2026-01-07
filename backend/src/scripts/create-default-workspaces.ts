import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { WorkspacesService } from '../workspaces/workspaces.service';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

async function bootstrap() {
  console.log('🚀 Starting default workspace migration...');
  
  const app = await NestFactory.createApplicationContext(AppModule);
  
  try {
    const workspacesService = app.get(WorkspacesService);
    const usersService = app.get(UsersService);
    const usersRepository = app.get<Repository<User>>(getRepositoryToken(User));

    const users = await usersRepository.find();
    console.log(`Found ${users.length} users.`);

    for (const user of users) {
      console.log(`Checking user: ${user.email} (${user.id})...`);
      
      const userWorkspaces = await workspacesService.findAll(user.id);
      
      if (userWorkspaces.length === 0) {
        console.log(`  - No workspaces found. Creating default 'Personal' workspace...`);
        
        const defaultWorkspace = await workspacesService.create(
          {
            name: 'Personal',
            currency: 'USD',
          },
          user.id,
        );

        await usersService.update(user.id, {
          defaultWorkspaceId: defaultWorkspace.id,
        });
        
        console.log(`  ✅ Created workspace: ${defaultWorkspace.id}`);
      } else {
        console.log(`  - User already has ${userWorkspaces.length} workspace(s). Skipping.`);
        
        // Optional: Ensure defaultWorkspaceId is set if it's missing
        if (!user.defaultWorkspaceId && userWorkspaces.length > 0) {
             console.log(`  - Fixing missing defaultWorkspaceId...`);
             await usersService.update(user.id, {
                defaultWorkspaceId: userWorkspaces[0].id,
             });
             console.log(`  ✅ Set default workspace to: ${userWorkspaces[0].id}`);
        }
      }
    }

    console.log('✨ Migration completed successfully.');
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await app.close();
  }
}

bootstrap();
