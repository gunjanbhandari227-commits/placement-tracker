import { useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import StatCard from './components/StatCard.jsx'
import TaskItem from './components/TaskItem.jsx'
import './App.css'
function App() {
  const [taskTitle, setTaskTitle] = useState('')
  const [isDarkMode, setIsDarkMode]=useState(false)
  const [tasks, setTasks]= useState(()=>{
    const savedTasks= localStorage.getItem('tasks')
    return savedTasks ?  JSON.parse(savedTasks) : [
       { id: 1, title: ' LeetCode ', completed: false },
    { id: 2, title: 'Projects', completed: false },
    { id: 3, title: 'Up skilling', completed: false },
    ]
  })

  const completedTasks = tasks.filter((task) => task.completed).length
  const progress = tasks.length ===0 ? 0 :Math.round((completedTasks/tasks.length)*100)

  useEffect(()=>{
    localStorage.setItem('tasks' , JSON.stringify(tasks))
  },[tasks])

  function addTask() {
    if (taskTitle.trim() === '') return

    const newTask = {
      id: Date.now(),
      title: taskTitle,
      completed: false,
    }

    setTasks([...tasks, newTask])
    setTaskTitle('')
  }

  function toggleTask(id) {
    const updatedTasks = tasks.map((task) => {
      if (task.id === id) {
        return { ...task, completed: !task.completed }
      }

      return task
    })

    setTasks(updatedTasks)
  }

  function deleteTask(id) {
    const remainingTasks = tasks.filter((task) => task.id !== id)
    setTasks(remainingTasks)
  }

  return (
    <div
    style={{ minHeight: '100vh' , backgroundColor : isDarkMode ? '#070000' : '#ffffff' , color: isDarkMode? '#ffffff' : '#111827' 
      , padding : '20px',
    }}>
      <button onClick={() => setIsDarkMode(!isDarkMode)}> 
      {isDarkMode ? 'Light Mode' : 'Dark mode'}
      </button>
      <Header
        title="Placement Preparation Tracker"
        subtitle="Track your DSA, development and interview preparation."
      />
    <div className="stats">
      <StatCard label="Completed Tasks" value={completedTasks} />
      <StatCard label="Progress" value={`${progress}%`} />
      <StatCard label="Study Streak" value="1 day" />
    </div>
    <div className="progress-bar">
  <div
    className="progress-fill"
    style={{ width: `${progress}%` }}
    ></div>
     </div>
      <h2>Today's Tasks</h2>

      <input
        type="text"
        placeholder="Write a new task"
        value={taskTitle}
        onChange={(event) => setTaskTitle(event.target.value)}
      />

      <button onClick={addTask}>Add Task</button>

      <ul className = "task-list">
        {tasks.map((task) => (
          <TaskItem
          key={tasks.id}
          task= {task}
          onToggle={toggleTask}
          onDelete={deleteTask}
          />
        ))}
      </ul>
    </div>
  )
}

export default App