import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { WorkspaceGateway } from '../websocket/websocket.gateway';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    private readonly workspaceGateway: WorkspaceGateway,
  ) {}

  async create(
    workspaceId: string,
    createCategoryDto: CreateCategoryDto,
  ): Promise<Category> {
    const category = this.categoryRepository.create({
      ...createCategoryDto,
      workspaceId,
    });

    if (createCategoryDto.parentId) {
      const parent = await this.categoryRepository.findOne({
        where: { id: createCategoryDto.parentId, workspaceId },
      });
      if (!parent) {
        throw new NotFoundException('Parent category not found');
      }
      category.parent = parent;
    }

    const savedCategory = await this.categoryRepository.save(category);
    
    // Emit WebSocket event
    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'category',
      'created',
      savedCategory,
    );
    
    return savedCategory;
  }

  async findAll(workspaceId: string): Promise<Category[]> {
    return this.categoryRepository.find({
      where: { workspaceId },
      relations: ['children'],
      order: { name: 'ASC' },
    });
  }

  async findTrees(workspaceId: string): Promise<Category[]> {
    // This finds only root categories and includes their children
    return this.categoryRepository.find({
      where: { workspaceId, parentId: IsNull() },
      relations: ['children', 'children.children'], // Shallow tree for now
      order: { name: 'ASC' },
    });
  }

  async findOne(workspaceId: string, id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id, workspaceId },
      relations: ['parent', 'children'],
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async update(
    workspaceId: string,
    id: string,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<Category> {
    const category = await this.findOne(workspaceId, id);

    if (updateCategoryDto.parentId !== undefined) {
      if (updateCategoryDto.parentId === null) {
        category.parent = null;
        category.parentId = null;
      } else {
        const parent = await this.categoryRepository.findOne({
          where: { id: updateCategoryDto.parentId, workspaceId },
        });
        if (!parent) {
          throw new NotFoundException('Parent category not found');
        }
        category.parent = parent;
      }
    }

    Object.assign(category, updateCategoryDto);
    const updatedCategory = await this.categoryRepository.save(category);
    
    // Emit WebSocket event
    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'category',
      'updated',
      updatedCategory,
    );
    
    return updatedCategory;
  }

  async remove(workspaceId: string, id: string): Promise<void> {
    const category = await this.findOne(workspaceId, id);
    
    // Emit WebSocket event before removing
    this.workspaceGateway.emitResourceUpdate(
      workspaceId,
      'category',
      'deleted',
      { id: category.id },
    );
    
    await this.categoryRepository.remove(category);
  }
}