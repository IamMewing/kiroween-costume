// Wake - Ledger Component

import { useAppContext } from '../context/AppContext';
import TaskRow from './TaskRow';

function Ledger() {
  const { state } = useAppContext();
  const { tasks, mood } = state;

  if (tasks.length === 0) {
    return (
      <div className="ledger">
        <p className="ledger-empty">No active tasks in record.</p>
      </div>
    );
  }

  return (
    <div className="ledger">
      {tasks.map((task, index) => (
        <TaskRow 
          key={task.id} 
          task={task} 
          rowIndex={index}
          mood={mood}
        />
      ))}
    </div>
  );
}

export default Ledger;
