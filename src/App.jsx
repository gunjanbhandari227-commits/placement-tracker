    import { useEffect, useState } from 'react'
    import Header from './components/Header.jsx'
    import StatCard from './components/StatCard.jsx'
    import TaskItem from './components/TaskItem.jsx'
    import './App.css'
    function App() {
      const [taskTitle, setTaskTitle] = useState('')
      const [isDarkMode, setIsDarkMode]=useState(false)
      const [tasks, setTasks]= useState([])
      const [user, setUser] = useState(null)
      const [authMode, setAuthMode] = useState('login')
      const [name, setName] = useState('')
      const [email, setEmail] = useState('')
      const [password, setPassword] = useState('')
      const [authError, setAuthError] = useState('')
      const [isCheckingAuth, setIsCheckingAuth] = useState(true)
      const completedTasks = tasks.filter((task) => task.completed).length
      const progress = tasks.length ===0 ? 0 :Math.round((completedTasks/tasks.length)*100)
      const [notes, setNotes] = useState([])
      const [noteTitle, setNoteTitle] = useState('')
      const [noteContent, setNoteContent] = useState('')

      function loadTasks() {
        fetch('http://localhost:3000/tasks', {
          credentials: 'include',
        })
          .then((response) => response.json())
          .then((data) => {
            if (Array.isArray(data)) {
              setTasks(data)
            }
          })
      }
      function loadNotes() {
      fetch('http://localhost:3000/notes', {
        credentials: 'include',
      })
        .then((response) => response.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setNotes(data)
          }
        })
    }

      useEffect(() => {
        fetch('http://localhost:3000/auth/me', {
          credentials: 'include',
        })
          .then(async (response) => {
            const data = await response.json()

            if (response.ok) {
              setUser(data.user)
              loadTasks()
            }
          })
          .catch(() => {
            setUser(null)
          })
          .finally(() => {
            setIsCheckingAuth(false)
          })
      }, [])


    async function handleAuth(event){
      event.preventDefault()
      setAuthError('')
      const url= authMode==='signup'
      ? 'http://localhost:3000/auth/signup'
      : 'http://localhost:3000/auth/login'
      const body= authMode==='signup'
      ?{name,email,password}
      :{email,password}

      try{
        const response = await fetch(url,{
          method: 'POST',
          credentials:'include',
          headers:{
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        })
        const data= await response.json()
        if(!response.ok){
          setAuthError(data.message|| 'Something went wrong')
          return
        }
        setUser(data.user)
        setPassword('')
        loadTasks()
        loadNotes()

      }
      catch(error){
        setAuthError('Could not connect to the backend')
      }
    }
    
    async function handleLogout(){
      await fetch('http://localhost:3000/auth/logout' , {
        method: 'POST',
        credentials: 'include' ,
      })
      setUser(null)
      setTasks([])
      setNotes([])
      setPassword('')
      setAuthError('')
      setAuthMode('login')
    }

    function addTask() {
        if (taskTitle.trim() === '') return
      fetch('http://localhost:3000/tasks', {
      method: 'POST',credentials: 'include',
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
        method: 'PATCH',credentials: 'include',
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
        method: 'DELETE', credentials: 'include',
      }).then(() => {
        const remainingTasks = tasks.filter((task) => task._id !== id)
        setTasks(remainingTasks)
      })
    }
    async function addNote(event) {
  event.preventDefault()

  if (noteTitle.trim() === '' || noteContent.trim() === '') {
    return
  }

  const response = await fetch('http://localhost:3000/notes', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title: noteTitle, content: noteContent }),
  })

  const newNote = await response.json()
  setNotes([newNote, ...notes])
  setNoteTitle('')
  setNoteContent('')
  }

  async function deleteNote(id) {
    await fetch(`http://localhost:3000/notes/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    })

    setNotes(notes.filter((note) => note._id !== id))
  }

    if (isCheckingAuth) {
      return <p style={{ padding: '20px' }}>Loading...</p>
    }

if (!user) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <Header
          title="Placement Preparation Tracker"
          subtitle="Login to see your own tasks."
        />

        <h2>{authMode === 'signup' ? 'Create account' : 'Login'}</h2>

        <form onSubmit={handleAuth} className="auth-form">
          {authMode === 'signup' && (
            <div>
              <input
                type="text"
                placeholder="Name"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
          )}

          <div>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          {authError && <p className="auth-error">{authError}</p>}

          <button type="submit">
            {authMode === 'signup' ? 'Sign up' : 'Login'}
          </button>
        </form>

        <button
          type="button"
          className="auth-switch"
          onClick={() => {
            setAuthMode(authMode === 'signup' ? 'login' : 'signup')
            setAuthError('')
          }}
        >
          {authMode === 'signup'
            ? 'Already have an account? Login'
            : 'Need an account? Sign up'}
        </button>
      </div>
    </div>
  )
}

return (
  <div
    style={{
      minHeight: '100vh',
      backgroundColor: isDarkMode ? '#070000' : '#ffffff',
      color: isDarkMode ? '#ffffff' : '#111827',
      padding: '20px',
    }}
  >
    <button onClick={() => setIsDarkMode(!isDarkMode)}>
      {isDarkMode ? 'Light Mode' : 'Dark mode'}
    </button>

    <p>Logged in as {user.name}</p>
    <button onClick={handleLogout}>Logout</button>

    <Header
      title="Placement Preparation Tracker"
      subtitle="Track your development and interview preparation."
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

    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task._id}
          task={task}
          onToggle={toggleTask}
          onDelete={deleteTask}
        />
      ))}
    </ul>

    <h2>Notes</h2>

    <form onSubmit={addNote}>
      <div>
        <input
          type="text"
          placeholder="Note title"
          value={noteTitle}
          onChange={(event) => setNoteTitle(event.target.value)}
        />
      </div>

      <div>
        <textarea
          placeholder="Write your note"
          value={noteContent}
          onChange={(event) => setNoteContent(event.target.value)}
          rows="4"
        />
      </div>

      <button type="submit">Add Note</button>
    </form>

    <div>
      {notes.map((note) => (
        <div key={note._id} className="note-card">
          <h3>{note.title}</h3>
          <p>{note.content}</p>
          <button onClick={() => deleteNote(note._id)}>Delete</button>
        </div>
      ))}
    </div>
  </div>
)
}

export default App