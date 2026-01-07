import { IsEmail, IsEnum, IsOptional } from 'class-validator';
import { WorkspaceRole } from '../../workspace-members/entities/workspace-member.entity';

export class CreateInvitationDto {
  @IsEmail()
  email: string;

  @IsEnum(WorkspaceRole)
  @IsOptional()
  role?: WorkspaceRole;
}
