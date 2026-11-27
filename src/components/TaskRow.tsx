// Wake - TaskRow Component

import { Task, Mood } from '../types';
import { calculateTier } from '../utils/calculations';
import { getStateLabel } from '../utils/stateLabels';
import { useAppContext } from '../context/AppContext';
import { applyGlyphBlockout } from '../utils/textEffects';
import { isGraveState } from '../utils/graveState';
import LostSoulGhost from './LostSoulGhost';

interface TaskRowProps {
  task: Task;
  rowIndex: number;
  mood: Mood;
}

function TaskRow({ task, rowIndex, mood }: TaskRowProps) {
  const { actions } = useAppContext();
  const tier = calculateTier(task);
  const stateLabel = tier ? getStateLabel(tier, mood) : '';
  const inGraveState = isGraveState(task);

  // Calculate letter-spacing degradation
  const baseSpacing = 0;
  const degradationFactor = 0.05; // em per row
  const letterSpacing = baseSpacing + (rowIndex * degradationFactor);

  // Apply deterministic glyph blockout
  const displayTitle = applyGlyphBlockout(task.title, task.id, rowIndex);

  return (
    <div className="task-row">
      {inGraveState && <LostSoulGhost taskId={task.id} />}
      <div className="task-content" style={{ letterSpacing: `${letterSpacing}em` }}>
        {inGraveState && <span className="tombstone-marker" title="Abandoned task">🪦</span>}
        <span className="task-title">{displayTitle}</span>
        <span className="task-state">{stateLabel}</span>
      </div>
      <div className="task-actions">
        <button 
          className="task-button"
          onClick={() => actions.completeTask(task.id)}
          title="Complete task"
        >
          Complete
        </button>
        <button 
          className="task-button task-button-lay-to-rest"
          onClick={() => actions.layTaskToRest(task.id)}
          title="Lay task to rest"
        >
          Lay to Rest
        </button>
      </div>
    </div>
  );
}

export default TaskRow;
