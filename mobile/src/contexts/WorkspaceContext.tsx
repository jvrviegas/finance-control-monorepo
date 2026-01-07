import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Workspace, workspacesApi } from '../services/api/workspaces';
import { useAuth } from './AuthContext';

interface WorkspaceContextData {
  currentWorkspace: Workspace | null;
  workspaces: Workspace[];
  loading: boolean;
  selectWorkspace: (workspace: Workspace) => Promise<void>;
  refreshWorkspaces: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextData>({} as WorkspaceContextData);

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      loadWorkspaces();
    } else {
      setWorkspaces([]);
      setCurrentWorkspace(null);
    }
  }, [isAuthenticated]);

  const loadWorkspaces = async () => {
    try {
      setLoading(true);
      const data = await workspacesApi.findAll();
      setWorkspaces(data);

      // Load last selected workspace from storage
      const storedId = await AsyncStorage.getItem('@finance_control:workspace_id');
      if (storedId) {
        const workspace = data.find(w => w.id === storedId);
        if (workspace) {
          setCurrentWorkspace(workspace);
        } else if (data.length > 0) {
          setCurrentWorkspace(data[0]);
        }
      } else if (data.length > 0) {
        setCurrentWorkspace(data[0]);
      }
    } catch (error) {
      console.error('Error loading workspaces:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectWorkspace = async (workspace: Workspace) => {
    setCurrentWorkspace(workspace);
    await AsyncStorage.setItem('@finance_control:workspace_id', workspace.id);
  };

  const refreshWorkspaces = async () => {
    await loadWorkspaces();
  };

  return (
    <WorkspaceContext.Provider
      value={{
        currentWorkspace,
        workspaces,
        loading,
        selectWorkspace,
        refreshWorkspaces,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
};
