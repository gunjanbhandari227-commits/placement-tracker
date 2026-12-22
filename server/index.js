const express = require('express')
const cors= require('cors')
const app= express()

let tasks=[ {"id": 1, "title": "Solve LeetCode ", "completed": false},
  {"id": 2, "title": "Learn Express routes", "completed": true}]

app.use(cors())
app.use(express.json())
app.use((req,res,next)=>{
    console.log(req.method, req.url)
    next();
})

//create
app.post("/tasks", (req, res) => {
  if (req.body.title && req.body.title.trim() !== ""){ //validation
  const newTask={"id": Date.now() ,"title": req.body.title, "completed": false}
  tasks.push(newTask)
  res.status(201).json(newTask)
  }
  else{
    return res.status(400).json({ message: "Title is required" })
  }
})

//read
app.get("/", (req,res)=>{
    res.send("Placement Tracker backend is running")
})
app.get("/tasks" , (req,res)=>{
    res.json(tasks);
})


app.delete("/tasks/:id", (req, res) => {
  const id = Number(req.params.id)
  tasks = tasks.filter((data) => {
    return data.id !== id})
  res.send("Task deleted")
})

//update
app.patch("/tasks/:id",(req,res)=>{
    const id = Number(req.params.id)
    const task=tasks.find((task)=>{
        return task.id===id
    })
    if (!task) {
    return res.status(404).json({ message: "Task not found" })
    }
    task.completed= !task.completed
    res.json(task)
})



app.listen(3000)