/**
 * Task Row — swipeable task inside a GoalCard.
 * Swipe right  → mark done (green)
 * Swipe left   → mark failed (red)
 * Tap a marked row → reset to pending (undo)
 *
 * Uses Pointer Events so the same code covers touch and mouse.
 */
import { useRef, useState } from 'react';
import { CalendarIcon, CheckIcon, CrossIcon } from './icons';

// How far (px) the row must travel before a swipe counts.
const THRESHOLD = 80;
// Movement under this (px) is treated as a tap, not a drag.
const TAP_SLOP = 6;

export default function TaskRow({ task, onStatusChange }) {
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);

  function handlePointerDown(e) {
    startX.current = e.clientX;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e) {
    if (!dragging) return;
    setDx(e.clientX - startX.current);
  }

  function handlePointerUp() {
    if (!dragging) return;
    setDragging(false);

    if (dx >= THRESHOLD) {
      onStatusChange(task.id, 'done');
    } else if (dx <= -THRESHOLD) {
      onStatusChange(task.id, 'failed');
    } else if (Math.abs(dx) < TAP_SLOP && task.status !== 'pending') {
      // A tap on an already-marked row clears it.
      onStatusChange(task.id, 'pending');
    }

    setDx(0);
  }

  // Fade the action hint in proportion to drag progress.
  const doneOpacity = Math.max(0, Math.min(1, dx / THRESHOLD));
  const failedOpacity = Math.max(0, Math.min(1, -dx / THRESHOLD));

  const statusClass =
    task.status === 'done' ? ' done' : task.status === 'failed' ? ' failed' : '';

  return (
    <div className="task-swipe">
      <div className="task-swipe-action done" style={{ opacity: doneOpacity }}>
        <CheckIcon />
      </div>
      <div className="task-swipe-action failed" style={{ opacity: failedOpacity }}>
        <CrossIcon />
      </div>

      <div
        className={`task-row${statusClass}${dragging ? ' dragging' : ''}`}
        style={{ transform: `translateX(${dx}px)` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <CalendarIcon className="task-row-icon" />
        <span className="task-row-title">{task.title}</span>
        {task.status === 'done' && <CheckIcon className="task-row-status done" />}
        {task.status === 'failed' && <CrossIcon className="task-row-status failed" />}
      </div>
    </div>
  );
}
