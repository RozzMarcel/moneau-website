import { supabase } from './supabase';
import { Milestone, MilestoneTask } from '../types/milestone';

export const getMilestones = async (projectId: string): Promise<Milestone[]> => {
  const { data, error } = await supabase
    .from('milestones')
    .select(`
      *,
      tasks:milestone_tasks(*)
    `)
    .eq('project_id', projectId)
    .order('created_at');

  if (error) throw error;
  return data || [];
};

export const createMilestone = async (milestone: Partial<Milestone>): Promise<Milestone> => {
  const { data, error } = await supabase
    .from('milestones')
    .insert(milestone)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateMilestone = async (id: string, updates: Partial<Milestone>): Promise<void> => {
  const { error } = await supabase
    .from('milestones')
    .update(updates)
    .eq('id', id);

  if (error) throw error;
};

export const createMilestoneTask = async (task: Partial<MilestoneTask>): Promise<MilestoneTask> => {
  const { data, error } = await supabase
    .from('milestone_tasks')
    .insert(task)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateMilestoneTask = async (id: string, updates: Partial<MilestoneTask>): Promise<void> => {
  const { error } = await supabase
    .from('milestone_tasks')
    .update(updates)
    .eq('id', id);

  if (error) throw error;
};