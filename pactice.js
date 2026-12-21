const tasks=[
    {title: "TASK1 ",completed: true},
    {title: "TASK2 ",completed: false},
    {title: "TASK3 ",completed: false},
]
const totalTasks=tasks.map((val)=>{
    return val.title
})
const completed= tasks.filter((val)=>{
    // if(val.completed){
    //     return true;
    // }
    return val.completed
})
console.log(totalTasks)
console.log(completed)