/**
 * Goal Card — expandable accordion card for the Home screen
 * Shows goal metadata + title; expands to reveal its task rows.
 */
import { useState } from 'react';
import { ChevronDownIcon, CalendarIcon } from './icons';

export default function GoalCard({ goal }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className={`goal-card${expanded ? ' expanded' : ''}`}>
      <button
        className="goal-card-header"
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <div>
          <p className="goal-card-meta">
            {goal.system} | {goal.category}
          </p>
          <h2 className="goal-card-title">{goal.title}</h2>
        </div>
        <ChevronDownIcon className="goal-card-chevron" />
      </button>

      <div className="goal-card-tasks">
        <div className="goal-card-tasks-inner">
          {goal.tasks.map((task) => (
            <div className="task-row" key={task.id}>
              <CalendarIcon className="task-row-icon" />
              <span>{task.title}</span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
