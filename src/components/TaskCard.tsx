// Wake - Task Card
// A task rendered as a premium "folder" tile: a jewel-tone gradient
// cover (stable per task), the task title, its state label, and a
// progress bar whose fill + colour read the task's decay tier. Grave
// (abandoned) tasks desaturate, gain a tombstone, and keep their
// orbiting lost-soul ghost. All horror logic is reused unchanged.

import { Task, Mood, TaskTier } from '../types';
import { calculateTier } from '../utils/calculations';
import { getStateLabel } from '../utils/stateLabels';
import { applyGlyphBlockout } from '../utils/textEffects';
import { isGraveState } from '../utils/graveState';
import { useAppContext } from '../context/AppContext';
import LostSoulGhost from './LostSoulGhost';

interface TaskCardProps {
  task: Task;
  index: number;
  mood: Mood;
  archived?: boolean;
}

// Six jewel covers, matching the reference's folder palette. Assigned
// by a stable hash of the task id so each card keeps its colour.
const COVERS = [
  { from: '#1f6f78', to: '#0c2d35', tab: '#2bb8ac' },
  { from: '#2f6b3a', to: '#122a1a', tab: '#52c878' },
  { from: '#6b5a2f', to: '#2c2410', tab: '#cdae55' },
  { from: '#4a2f6b', to: '#1f1333', tab: '#9a6ad0' },
  { from: '#6b2f55', to: '#2f1322', tab: '#d06aa8' },
  { from: '#2f4a6b', to: '#131f33', tab: '#6a94d0' },
];

function hashIndex(id: string, len: number): number {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h) % len;
}

// Decay tier -> progress fill + tone. null tier means brand-new (full).
function tierProgress(tier: TaskTier | null): { pct: number; tone: string } {
  switch (tier) {
    case 'lingering':
      return { pct: 66, tone: 'warn' };
    case 'old':
      return { pct: 38, tone: 'warn2' };
    case 'abandoned':
      return { pct: 14, tone: 'danger' };
    case 'fresh':
      return { pct: 90, tone: 'calm' };
    default:
      return { pct: 100, tone: 'calm' };
  }
}

function TaskCard({ task, index, mood, archived = false }: TaskCardProps) {
  const { actions } = useAppContext();
  const tier = calculateTier(task);
  const stateLabel = archived ? 'At rest' : tier ? getStateLabel(tier, mood) : 'Awake';
  const grave = !archived && isGraveState(task);
  const displayTitle = archived ? task.title : applyGlyphBlockout(task.title, task.id, index);

  const cover = COVERS[hashIndex(task.id, COVERS.length)];
  const { pct, tone } = tierProgress(tier);

  const coverStyle = grave
    ? { ['--cover-from' as string]: '#2a2228', ['--cover-to' as string]: '#141013', ['--cover-tab' as string]: '#7a5a5a' }
    : { ['--cover-from' as string]: cover.from, ['--cover-to' as string]: cover.to, ['--cover-tab' as string]: cover.tab };

  return (
    <article
      className={`wake-card ${grave ? 'wake-card--grave' : ''} ${archived ? 'wake-card--archived' : ''}`}
      style={{ ...coverStyle, animationDelay: `${Math.min(index, 5) * 55}ms` }}
    >
      {grave && <LostSoulGhost taskId={task.id} />}
      <div className="wake-card-cover">
        <span className="wake-card-tab" aria-hidden="true" />
        <span className="wake-card-sheen" aria-hidden="true" />
        {grave && (
          <span className="wake-card-tomb" title="Abandoned task" aria-label="Abandoned task">
            🪦
          </span>
        )}
        {archived && <span className="wake-card-tomb" aria-hidden="true">✦</span>}

        {!archived && (
          <div className="wake-card-actions">
            <button
              type="button"
              className="wake-chip"
              onClick={() => actions.completeTask(task.id)}
              title="Complete task"
            >
              Complete
            </button>
            <button
              type="button"
              className="wake-chip wake-chip--rest"
              onClick={() => actions.layTaskToRest(task.id)}
              title="Lay task to rest"
            >
              Lay to rest
            </button>
          </div>
        )}
      </div>

      <div className="wake-card-meta">
        <div className="wake-card-titlerow">
          <span className="wake-card-title">{displayTitle}</span>
          <span className="wake-card-state">{stateLabel}</span>
        </div>
        <div className="wake-card-bar" role="presentation">
          <span className={`wake-card-bar-fill wake-card-bar-fill--${tone}`} style={{ width: `${pct}%` }} />
        </div>
      </div>
    </article>
  );
}

export default TaskCard;
