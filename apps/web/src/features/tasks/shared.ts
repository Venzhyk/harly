export type TaskStatus = "pending" | "in_progress" | "completed" | "canceled";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export type TaskItem = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  completedAt: string | null;
  ownerId: string;
  ownerName: string;
  ownerImage: string | null;
  ownerUsername: string | null;
  candidateId: string | null;
  candidateName: string | null;
  applicationId: string | null;
  jobId: string | null;
  jobTitle: string | null;
  interviewId: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
};

/** Resolve a built-in status through `features.tasks.TaskBoard.statuses`. */
export type TaskStatusTranslator = (key: TaskStatus) => string;

/** Stable English fallback for non-UI consumers such as the MCP search tool. */
export function taskStatusFallbackLabel(status: string): string {
  const labels: Record<TaskStatus, string> = {
    pending: "To do",
    in_progress: "In progress",
    completed: "Done",
    canceled: "Canceled",
  };
  return status in labels ? labels[status as TaskStatus] : "Unknown status";
}

export function taskStatusLabel(
  status: TaskStatus,
  t: TaskStatusTranslator,
): string {
  return t(status);
}

export const TASK_STATUSES: TaskStatus[] = [
  "pending",
  "in_progress",
  "completed",
  "canceled",
];

export const TASK_PRIORITIES: TaskPriority[] = [
  "low",
  "medium",
  "high",
  "urgent",
];

/** Date-only task values are stored at UTC midnight; keep comparisons based on
 * the intended calendar day instead of the browser/server timezone. */
export function taskDateKey(iso: string | null): string | null {
  return iso ? iso.slice(0, 10) : null;
}

export function currentTaskDateKey(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function taskDueState(
  iso: string | null,
  now = new Date(),
): "overdue" | "today" | "soon" | null {
  const due = taskDateKey(iso);
  if (!due) return null;
  const today = currentTaskDateKey(now);
  if (due < today) return "overdue";
  if (due === today) return "today";
  return "soon";
}
