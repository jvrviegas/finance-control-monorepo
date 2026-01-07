import api from './index';

export enum CategoryType {
  INCOME = 'income',
  EXPENSE = 'expense',
  TRANSFER = 'transfer',
}

export interface Category {
  id: string;
  workspaceId: string;
  name: string;
  type: CategoryType;
  icon?: string;
  color?: string;
  parentId?: string | null;
  parent?: Category | null;
  children?: Category[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryDto {
  name: string;
  type: CategoryType;
  icon?: string;
  color?: string;
  parentId?: string;
  active?: boolean;
}

export interface UpdateCategoryDto extends Partial<CreateCategoryDto> {}

export const categoriesApi = {
  /**
   * Get all categories for a workspace
   */
  getAll: async (workspaceId: string, tree?: boolean): Promise<Category[]> => {
    const response = await api.get(`/workspaces/${workspaceId}/categories`, {
      params: { tree: tree ? 'true' : 'false' },
    });
    return response.data;
  },

  /**
   * Get a single category
   */
  getOne: async (workspaceId: string, id: string): Promise<Category> => {
    const response = await api.get(`/workspaces/${workspaceId}/categories/${id}`);
    return response.data;
  },

  /**
   * Create a new category
   */
  create: async (workspaceId: string, data: CreateCategoryDto): Promise<Category> => {
    const response = await api.post(`/workspaces/${workspaceId}/categories`, data);
    return response.data;
  },

  /**
   * Update a category
   */
  update: async (
    workspaceId: string,
    id: string,
    data: UpdateCategoryDto,
  ): Promise<Category> => {
    const response = await api.patch(`/workspaces/${workspaceId}/categories/${id}`, data);
    return response.data;
  },

  /**
   * Delete a category
   */
  delete: async (workspaceId: string, id: string): Promise<void> => {
    await api.delete(`/workspaces/${workspaceId}/categories/${id}`);
  },
};
