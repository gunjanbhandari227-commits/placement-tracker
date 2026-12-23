    import { useEffect, useState } from 'react'
    import Header from './components/Header.jsx'
    import StatCard from './components/StatCard.jsx'
    import TaskItem from './components/TaskItem.jsx'
    import './App.css'
    function App() {
      const [taskTitle, setTaskTitle] = useState('')
      const [isDarkMode, setIsDarkMode]=useState(false)
      const [tasks, setTasks]= useState([])

      const completedTasks = tasks.filter((task) => task.completed).length
      const progress = tasks.length ===0 ? 0 :Math.round((completedTasks/tasks.length)*100)

      
      useEffect(()=>{
        fetch('http://localhost:3000/tasks').then((response)=>response.json()).then((data)=>{
          setTasks(data)
        })
      },[])

    function addTask() {
        if (taskTitle.trim() === '') return
      fetch('http://localhost:3000/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title: taskTitle }),
      })
      .then((response) => response.json())
      .then((newTask) => {
        setTasks([...tasks, newTask])
        setTaskTitle('')
      })
    }

      function toggleTask(id) {
      fetch(`http://localhost:3000/tasks/${id}`, {
        method: 'PATCH',
      })
        .then((response) => response.json())
        .then((updatedTask) => {
          const updatedTasks = tasks.map((task) => {
            if (task._id === id) {
              return updatedTask
            }
            return task
          })
          setTasks(updatedTasks)
        })
    }

    function deleteTask(id) {
      fetch(`http://localhost:3000/tasks/${id}`, {
        method: 'DELETE',
      }).then(() => {
        const remainingTasks = tasks.filter((task) => task._id !== id)
        setTasks(remainingTasks)
      })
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
            key={task._id}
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