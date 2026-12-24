require('dotenv').config()
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const bcrypt= require('bcrypt')
const jwt= require('jsonwebtoken')
const cookieParser= require('cookie-parser')
const Task= require('./models/Task')
const User= require('./models/User')
const Note = require('./models/Note')
const app = express()

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected')
  })
  .catch((error) => {
    console.log('MongoDB connection error:', error.message)
  })

app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  })
)

app.use(express.json())
app.use(cookieParser())

app.post('/auth/login', async(req,res)=>{
  try{
    const {email,password}= req.body
    if(!email || !password){
      return res.status(400).json({message: 'All fields are required'})

    }
    const user= await User.findOne({
      email: email.trim().toLowerCase(),
    })
    if(!user){
      return res.status(400).json({message: 'Invalid email or password '})
    }
    const isPasswordCorrect= await bcrypt.compare(password, user.password)
    if(!isPasswordCorrect){
      return res.status(400).json ({message: 'Invalid email or password'})
    }
    const token= jwt.sign(
      {userId : user._id},
      process.env.JWT_SECRET,
      {expiresIn: '7d'}
    )
    res.cookie('token' , token,{
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 7*24*60*60*1000,
    })

    res.json({
      message: 'Login successful',
      user:{
        id: user._id,
        name: user.name,
        email: user.email,
      },
    })
  }catch(error){
    console.log('Login error:', error.message)
    res.status(500).json({message: 'Login failed'})
  }
})

app.post('/auth/signup', async(req,res)=>{
  try{
    const {name, email, password}= req.body
    if(!name || !email || !password){
      return res.status(400).json({message: 'All fields are required'})
    }

    const existingUser= await User.findOne({
      email: email.trim().toLowerCase(),
    })

    if(existingUser){
      return res.status(400).json({message: 'User already exists'})

    }

    const hashedPassword= await bcrypt.hash(password,10)

    const user= await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
    })

    const token= jwt.sign(
      {userId: user._id},
      process.env.JWT_SECRET,
      {expiresIn: '7d'}
    )

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 7*24*60*60*1000,
    })

    res.status(201).json({
      message: 'Signup succesful',
      user:{
        id: user._id,
        name: user.name,
        email: user.email,
      },
    })
  }
  catch(error){
    console.log('Signup error: ',error.message)
    res.status(500).json({message: 'Signup failed'})
  }
})
const requireAuth = async (req, res, next) => {
  try {
    const token = req.cookies.token

    if (!token) {
      return res.status(401).json({ message: 'Please login first' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const user = await User.findById(decoded.userId).select('-password')

    if (!user) {
      return res.status(401).json({ message: 'Please login first' })
    }

    req.user = user
    next()
  } catch (error) {
    return res.status(401).json({ message: 'Please login first' })
  }
}

app.get('/auth/me', requireAuth, (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
    },
  })
})

app.post('/auth/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
  })

  res.json({ message: 'Logout successful' })
})


//create
app.post('/tasks', requireAuth,async (req, res) => {
  try {
    if (!req.body.title || req.body.title.trim() === '') {
      return res.status(400).json({ message: 'Title is required' })
    }

    const newTask = await Task.create({
      title: req.body.title.trim(),
      user: req.user._id,
    })

    res.status(201).json(newTask)
  } catch (error) {
    res.status(500).json({ message: 'Could not create task' })
  }
})
//read

app.get('/tasks',requireAuth, async (req, res) => {
  try {
    const tasks = await Task.find({user: req.user._id}).sort({ createdAt: -1 })
    res.json(tasks)
  } catch (error) {
    res.status(500).json({ message: 'Could not load tasks' })
  }
})


  app.delete('/tasks/:id',requireAuth, async (req, res) => {
    try {
      const deletedTask = await Task.findByIdAndDelete({
        _id:req.params.id,
        user: req.user._id,
      })

      if (!deletedTask) {
        return res.status(404).json({ message: 'Task not found' })
      }

      res.json({ message: 'Task deleted' })
    } catch (error) {
      res.status(404).json({ message: 'Task not found' })
    }
  })

//update
  app.patch('/tasks/:id', requireAuth,async (req, res) => {
    try {
      const task = await Task.findById({
        _id:req.params.id,
        user: req.user._id,
    })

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


app.post('/notes', requireAuth, async (req, res) => {
  try {
    const { title, content } = req.body

    if (!title || !content || title.trim() === '' || content.trim() === '') {
      return res.status(400).json({ message: 'Title and content are required' })
    }

    const newNote = await Note.create({
      title: title.trim(),
      content: content.trim(),
      user: req.user._id,
    })

    res.status(201).json(newNote)
  } catch (error) {
    res.status(500).json({ message: 'Could not create note' })
  }
})

app.get('/notes', requireAuth, async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user._id }).sort({ createdAt: -1 })
    res.json(notes)
  } catch (error) {
    res.status(500).json({ message: 'Could not load notes' })
  }
})

app.delete('/notes/:id', requireAuth, async (req, res) => {
  try {
    const deletedNote = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    })

    if (!deletedNote) {
      return res.status(404).json({ message: 'Note not found' })
    }

    res.json({ message: 'Note deleted' })
  } catch (error) {
    res.status(404).json({ message: 'Note not found' })
  }
})



app.listen(3000)