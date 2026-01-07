import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActivityLog } from './entities/activity-log.entity';

@Injectable()
export class ActivityLogService {
  constructor(
    @InjectRepository(ActivityLog)
    private readonly activityLogRepository: Repository<ActivityLog>,
  ) {}

  async log(
    workspaceId: string,
    userId: string | null,
    action: string,
    resourceType: string,
    resourceId?: string,
    details?: any,
  ): Promise<ActivityLog> {
    const log = this.activityLogRepository.create({
      workspaceId,
      userId,
      action,
      resourceType,
      resourceId,
      details,
    });

    return this.activityLogRepository.save(log);
  }

  async findAllByWorkspace(workspaceId: string): Promise<ActivityLog[]> {
    return this.activityLogRepository.find({
      where: { workspaceId },
      relations: ['user'],
      order: { timestamp: 'DESC' },
      take: 50, // Limit to last 50 actions for now
    });
  }
}