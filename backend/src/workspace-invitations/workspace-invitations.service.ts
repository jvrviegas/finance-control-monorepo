import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  WorkspaceInvitation,
  InvitationStatus,
} from './entities/workspace-invitation.entity';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import { randomBytes } from 'crypto';
import { WorkspacesService } from '../workspaces/workspaces.service';
import { NotificationsService } from '../notifications/notifications.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class WorkspaceInvitationsService {
  constructor(
    @InjectRepository(WorkspaceInvitation)
    private readonly invitationRepository: Repository<WorkspaceInvitation>,
    private readonly workspacesService: WorkspacesService,
    private readonly notificationsService: NotificationsService,
    private readonly usersService: UsersService,
  ) {}

  async create(
    workspaceId: string,
    invitedById: string,
    createInvitationDto: CreateInvitationDto,
  ): Promise<WorkspaceInvitation> {
    // Check if there's already a pending invitation for this email in this workspace
    const existingInvitation = await this.invitationRepository.findOne({
      where: {
        workspaceId,
        email: createInvitationDto.email,
        status: InvitationStatus.PENDING,
      },
    });

    if (existingInvitation) {
      // If it's expired, we can reuse it or delete it. For now, let's just error.
      if (existingInvitation.expiresAt > new Date()) {
        throw new BadRequestException(
          'A pending invitation already exists for this email',
        );
      }
      // If expired, delete it so we can create a new one
      await this.invitationRepository.remove(existingInvitation);
    }

    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiration

    const invitation = this.invitationRepository.create({
      ...createInvitationDto,
      workspaceId,
      invitedById,
      token,
      expiresAt,
    });

    const savedInvitation = await this.invitationRepository.save(invitation);

    // Send notification
    const workspace = await this.workspacesService.findOne(workspaceId, invitedById);
    const inviter = await this.usersService.findById(invitedById);
    
    await this.notificationsService.sendInvitationEmail(
      savedInvitation.email,
      workspace.name,
      inviter?.displayName || inviter?.email || 'Someone',
      savedInvitation.token,
    );

    return savedInvitation;
  }

  async findAll(workspaceId: string): Promise<WorkspaceInvitation[]> {
    return this.invitationRepository.find({
      where: { workspaceId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOneByToken(token: string): Promise<WorkspaceInvitation> {
    const invitation = await this.invitationRepository.findOne({
      where: { token },
      relations: ['workspace', 'invitedBy'],
    });

    if (!invitation) {
      throw new NotFoundException('Invitation not found');
    }

    if (invitation.status !== InvitationStatus.PENDING) {
      throw new BadRequestException(`Invitation is already ${invitation.status}`);
    }

    if (invitation.expiresAt < new Date()) {
      invitation.status = InvitationStatus.EXPIRED;
      await this.invitationRepository.save(invitation);
      throw new BadRequestException('Invitation has expired');
    }

    return invitation;
  }

  async accept(token: string, userId: string): Promise<void> {
    const invitation = await this.findOneByToken(token);
    const user = await this.usersService.findById(userId);

    await this.workspacesService.addMember(
      invitation.workspaceId,
      userId,
      invitation.role,
      invitation.invitedById,
    );

    invitation.status = InvitationStatus.ACCEPTED;
    await this.invitationRepository.save(invitation);

    // Notify inviter
    const workspace = await this.workspacesService.findOne(invitation.workspaceId, userId);
    const inviter = await this.usersService.findById(invitation.invitedById);

    if (inviter) {
      await this.notificationsService.sendInvitationAcceptedEmail(
        inviter.email,
        workspace.name,
        user?.displayName || user?.email || 'A new member',
      );
    }
  }

  async remove(workspaceId: string, id: string): Promise<void> {
    const invitation = await this.invitationRepository.findOne({
      where: { id, workspaceId },
    });

    if (!invitation) {
      throw new NotFoundException('Invitation not found');
    }

    await this.invitationRepository.remove(invitation);
  }

  async updateStatus(
    id: string,
    status: InvitationStatus,
  ): Promise<WorkspaceInvitation> {
    const invitation = await this.invitationRepository.findOne({
      where: { id },
    });

    if (!invitation) {
      throw new NotFoundException('Invitation not found');
    }

    invitation.status = status;
    return this.invitationRepository.save(invitation);
  }
}