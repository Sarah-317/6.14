import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Project, WorkflowNode, AgentTask, Report, ChatMessage, ProjectStatus } from '@/types';
import { generateId, WORKFLOW_STEPS } from '@/data/agents';
import { generateReport, generateThinkingMessages } from '@/data/reports';

interface ProjectState {
  projects: Project[];
  currentProjectId: string | null;
  workflowNodes: WorkflowNode[];
  tasks: AgentTask[];
  reports: Report[];
  chatMessages: ChatMessage[];

  createProject: (name: string, goal: string, industry: string) => string;
  deleteProject: (id: string) => void;
  setCurrentProject: (id: string | null) => void;
  updateProjectStatus: (id: string, status: ProjectStatus) => void;
  startWorkflow: (projectId: string) => void;
  runNextStep: (projectId: string) => void;
  addChatMessage: (message: ChatMessage) => void;
  getProjectById: (id: string) => Project | undefined;
  getProjectNodes: (projectId: string) => WorkflowNode[];
  getProjectReports: (projectId: string) => Report[];
  getProjectTasks: (projectId: string) => AgentTask[];
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      projects: [],
      currentProjectId: null,
      workflowNodes: [],
      tasks: [],
      reports: [],
      chatMessages: [],

      createProject: (name, goal, industry) => {
        const id = generateId();
        const project: Project = {
          id,
          name,
          goal,
          industry,
          status: 'draft',
          createdAt: new Date().toISOString(),
          currentStep: -1,
        };

        const nodes: WorkflowNode[] = WORKFLOW_STEPS.map((step) => ({
          id: generateId(),
          projectId: id,
          agentId: step.agentId,
          name: step.name,
          status: 'pending',
          order: step.order,
          input: goal,
          output: '',
        }));

        set((state) => ({
          projects: [...state.projects, project],
          workflowNodes: [...state.workflowNodes, ...nodes],
          currentProjectId: id,
        }));

        return id;
      },

      deleteProject: (id) => {
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
          workflowNodes: state.workflowNodes.filter((n) => n.projectId !== id),
          tasks: state.tasks.filter((t) => t.projectId !== id),
          reports: state.reports.filter((r) => r.projectId !== id),
          chatMessages: state.chatMessages.filter((m) => m.projectId !== id),
          currentProjectId: state.currentProjectId === id ? null : state.currentProjectId,
        }));
      },

      setCurrentProject: (id) => set({ currentProjectId: id }),

      updateProjectStatus: (id, status) => {
        set((state) => ({
          projects: state.projects.map((p) => (p.id === id ? { ...p, status } : p)),
        }));
      },

      startWorkflow: (projectId) => {
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, status: 'running' as ProjectStatus, currentStep: 0 } : p
          ),
          workflowNodes: state.workflowNodes.map((n) =>
            n.projectId === projectId && n.order === 0 ? { ...n, status: 'running' as const } : n
          ),
        }));

        const project = get().projects.find((p) => p.id === projectId);
        if (project) {
          const firstNode = get().workflowNodes.find(
            (n) => n.projectId === projectId && n.order === 0
          );
          if (firstNode) {
            const thinkingMsgs = generateThinkingMessages(firstNode.agentId, project.goal);
            thinkingMsgs.forEach((msg) => get().addChatMessage({ ...msg, projectId }));
          }
        }
      },

      runNextStep: (projectId) => {
        const project = get().projects.find((p) => p.id === projectId);
        if (!project) return;

        const currentStep = project.currentStep;
        const nodes = get().workflowNodes.filter((n) => n.projectId === projectId);

        // Complete current node
        const currentNode = nodes.find((n) => n.order === currentStep);
        if (currentNode && currentNode.status === 'running') {
          const report = generateReport(currentNode.agentId, project.goal, project.industry, projectId);

          set((state) => ({
            workflowNodes: state.workflowNodes.map((n) =>
              n.id === currentNode.id
                ? {
                    ...n,
                    status: 'completed' as const,
                    output: report.title,
                    completedAt: new Date().toISOString(),
                  }
                : n
            ),
            reports: [...state.reports, report],
            tasks: [
              ...state.tasks,
              {
                id: generateId(),
                agentId: currentNode.agentId,
                projectId,
                type: report.type,
                status: 'completed' as const,
                input: project.goal,
                output: report.title,
                createdAt: new Date().toISOString(),
                completedAt: new Date().toISOString(),
              },
            ],
          }));

          // Add output message
          get().addChatMessage({
            id: generateId(),
            agentId: currentNode.agentId,
            type: 'output',
            content: `✅ ${currentNode.name}完成！已生成报告：${report.title}`,
            timestamp: new Date().toISOString(),
            projectId,
          });
        }

        // Start next node
        const nextStep = currentStep + 1;
        if (nextStep < WORKFLOW_STEPS.length) {
          const nextNode = nodes.find((n) => n.order === nextStep);
          if (nextNode) {
            set((state) => ({
              projects: state.projects.map((p) =>
                p.id === projectId ? { ...p, currentStep: nextStep } : p
              ),
              workflowNodes: state.workflowNodes.map((n) =>
                n.id === nextNode.id ? { ...n, status: 'running' as const, startedAt: new Date().toISOString() } : n
              ),
            }));

            const thinkingMsgs = generateThinkingMessages(nextNode.agentId, project.goal);
            thinkingMsgs.forEach((msg) => get().addChatMessage({ ...msg, projectId }));
          }
        } else {
          // Workflow completed
          set((state) => ({
            projects: state.projects.map((p) =>
              p.id === projectId ? { ...p, status: 'completed' as ProjectStatus } : p
            ),
          }));

          get().addChatMessage({
            id: generateId(),
            agentId: 'data-analysis',
            type: 'system',
            content: '🎉 创业工作流全部完成！所有Agent已协同完成分析，请在报告中心查看完整产出。',
            timestamp: new Date().toISOString(),
            projectId,
          });
        }
      },

      addChatMessage: (message) => {
        set((state) => ({
          chatMessages: [...state.chatMessages, message],
        }));
      },

      getProjectById: (id) => get().projects.find((p) => p.id === id),
      getProjectNodes: (projectId) => get().workflowNodes.filter((n) => n.projectId === projectId),
      getProjectReports: (projectId) => get().reports.filter((r) => r.projectId === projectId),
      getProjectTasks: (projectId) => get().tasks.filter((t) => t.projectId === projectId),
    }),
    {
      name: 'opc-project-store',
    }
  )
);
