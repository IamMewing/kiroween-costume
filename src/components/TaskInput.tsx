// Wake - TaskInput Component

import { useState, FormEvent } from 'react';
import { useAppContext } from '../context/AppContext';

function TaskInput() {
  const { actions } = useAppContext();
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    
    const trimmed = title.trim();
    
    // Validation
    if (!trimmed) {
      setError('Task title cannot be empty');
      return;
    }
    
    if (trimmed.length > 500) {
      setError('Task title cannot exceed 500 characters');
      return;
    }

    // Create task
    actions.createTask(trimmed);
    setTitle('');
    setError('');
  };

  return (
    <form className="task-input" onSubmit={handleSubmit}>
      <input
        type="text"
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          setError('');
        }}
        placeholder="Enter task title..."
        className="task-input-field"
        maxLength={500}
      />
      <button type="submit" className="task-input-button">
        Create Task
      </button>
      {error && <span className="task-input-error">{error}</span>}
    </form>
  );
}

export default TaskInput;
