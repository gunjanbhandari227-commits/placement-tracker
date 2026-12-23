function TaskItem({ task, onToggle, onDelete }) {
  return (
    <li className= "task-item">
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task._id)}
      />

      <span
        style={{
          textDecoration: task.completed ? 'line-through' : 'none',
        }}
      >
        {task.title}
      </span>

      <button onClick={() => onDelete(task._id)}>Delete</button>
    </li>
  )
}

export default TaskItem