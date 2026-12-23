require('dotenv').config()
const Task = require('./models/Task')
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const app = express()

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected')
  })
  .catch((error) => {
    console.log('MongoDB connection error:', error.message)
  })


app.use(cors())
app.use(express.json())
app.use((req,res,next)=>{
    console.log(req.method, req.url)
    next();
})

//create
app.post('/tasks', async (req, res) => {
  try {
    if (!req.body.title || req.body.title.trim() === '') {
      return res.status(400).json({ message: 'Title is required' })
    }

    const newTask = await Task.create({
      title: req.body.title.trim(),
    })

    res.status(201).json(newTask)
  } catch (error) {
    res.status(500).json({ message: 'Could not create task' })
  }
})
//read

app.get('/tasks', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 })
    res.json(tasks)
  } catch (error) {
    res.status(500).json({ message: 'Could not load tasks' })
  }
})


  app.delete('/tasks/:id', async (req, res) => {
    try {
      const deletedTask = await Task.findByIdAndDelete(req.params.id)

      if (!deletedTask) {
        return res.status(404).json({ message: 'Task not found' })
      }

      res.json({ message: 'Task deleted' })
    } catch (error) {
      res.status(404).json({ message: 'Task not found' })
    }
  })

//update
app.patch('/tasks/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)

    if (!task) {
      return res.status(404).json({ message: 'Task not found' })
    }

    task.completed = !task.completed
    await task.save()

    res.json(task)
  } catch (error) {
    res.status(404).json({ message: 'Task not found' })
  }
})



app.listen(3000)