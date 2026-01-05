 import express from "express";
 import {Pool} from "pg";

 import dotenv from "dotenv";
 import path from "path";

 dotenv.config({ path: path.join(process.cwd(), ".env")});
 

const app = express()
const port = 5000

//parser
app.use(express.json());
//app.use(express.urlencoded())

const pool = new Pool
(
  {
    connectionString:`${process.env.CONNECTION_STR}`
  }
)

const initdb = async () =>
{
  await pool.query(
    `
    CREATE TABLE IF NOT EXISTS users
    (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    age INT,
    phone VARCHAR(15),
    address TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
    
    )
    `


  );

await pool.query
(
  `
  CREATE TABLE IF NOT EXISTS todos
  (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT false,
  due_date DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
  
  )
  `
);



}

 

 

initdb();

 

app.get('/', (req, res) => {
  res.send('Hello World! Next level Developer')
})



app.post('/', (req, res) => {
   console.log(req.body);

   res.status(201).json(
    {
      success:true,
      message: "Api is working",
    }
   )
})





app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
