import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActivityLog } from './entities/activity-log.entity';

import { PaginationDto, PaginatedResult } from '../common/dto/pagination.dto';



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



  async findAllByWorkspace(

    workspaceId: string,

    paginationDto: PaginationDto,

  ): Promise<PaginatedResult<ActivityLog>> {

    const { page = 1, limit = 20 } = paginationDto;

    const skip = (page - 1) * limit;



    const [data, totalItems] = await this.activityLogRepository.findAndCount({

      where: { workspaceId },

      relations: ['user'],

      order: { timestamp: 'DESC' },

      take: limit,

      skip,

    });



    const totalPages = Math.ceil(totalItems / limit);



    return {

      data,

      meta: {

        totalItems,

        itemCount: data.length,

        itemsPerPage: limit,

        totalPages,

        currentPage: page,

      },

    };

  }

}
