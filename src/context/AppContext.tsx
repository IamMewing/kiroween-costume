// Wake - Application Context

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Task, Mood } from '../types';
import { calculateUnrest, calculateMood } from '../utils/calculations';
import { loadTasks, saveTasks, loadArchive, saveArchive } from '../utils/storage';

interface AppState {
  tasks: Task[];
  archive: Task[];
  unrest: number;
  mood: Mood;
  switchActive: boolean;
}

interface AppActions {
  createTask: (title: string) => void;
  completeTask: (id: string) => void;
  layTaskToRest: (id: string) => void;
  flipSwitch: () => void;
}

interface AppContextValue {
  state: AppState;
  actions: AppActions;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [archive, setArchive] = useState<Task[]>([]);
  const [unrest, setUnrest] = useState(0);
  const [mood, setMood] = useState<Mood>('CALM');
  const [switchActive, setSwitchActive] = useState(false);

  // Load tasks and archive on mount
  useEffect(() => {
    const loadedTasks = loadTasks();
    const loadedArchive = loadArchive();
    setTasks(loadedTasks);
    setArchive(loadedArchive);
  }, []);

  // Recalculate unrest and mood whenever tasks change
  useEffect(() => {
    const newUnrest = calculateUnrest(tasks);
    const newMood = calculateMood(newUnrest);
    setUnrest(newUnrest);
    setMood(newMood);
  }, [tasks]);

  const actions: AppActions = {
    createTask: (title: string) => {
      // Validate title
      const trimmed = title.trim();
      if (!trimmed || trimmed.length === 0) {
        console.error('Task title cannot be empty or whitespace only');
        return;
      }
      if (trimmed.length > 500) {
        console.error('Task title cannot exceed 500 characters');
        return;
      }

      const now = Date.now();
      const newTask: Task = {
        id: `${now}-${Math.random().toString(36).substr(2, 9)}`,
        title: trimmed,
        createdAt: now,
        status: 'active',
        lastTouchedAt: now,
      };

      const updatedTasks = [...tasks, newTask];
      setTasks(updatedTasks);
      saveTasks(updatedTasks);
    },

    completeTask: (id: string) => {
      const task = tasks.find(t => t.id === id);
      if (!task) return;

      const updatedTask = { ...task, status: 'completed' as const };
      const updatedTasks = tasks.filter(t => t.id !== id);
      
      setTasks(updatedTasks);
      saveTasks([...updatedTasks, updatedTask]);
    },

    layTaskToRest: (id: string) => {
      const task = tasks.find(t => t.id === id);
      if (!task) return;

      const updatedTask = { ...task, status: 'laid_to_rest' as const };
      const updatedTasks = tasks.filter(t => t.id !== id);
      const updatedArchive = [...archive, updatedTask];

      setTasks(updatedTasks);
      setArchive(updatedArchive);
      saveTasks(updatedTasks);
      saveArchive(updatedArchive);
    },

    flipSwitch: () => {
      setSwitchActive(true);
      // Decay back after 3-5 seconds
      setTimeout(() => {
        setSwitchActive(false);
      }, 4000);
    },
  };

  const value: AppContextValue = {
    state: { tasks, archive, unrest, mood, switchActive },
    actions,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
}
