 import express, { NextFunction } from "express";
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


 const logger = (req:any, res:any, next:any) => {
  console.log(
    `${new Date().toISOString()} ${req.method} ${req.originalUrl}`
  );
  next();
};


 

app.get('/', (req, res) => {
  res.send('Hello World! Next level Developer')
})



app.post('/users', async (req, res) => {
   //console.log(req.body);

   const {name,email} = req.body;

   try{
       
    const result = await pool.query(
      `INSERT INTO users(name,email) VALUES($1,$2) RETURNING *`,[name,email]
    );

    //console.log(result.rows[0]);

    res.status(201).json({
          success:false,
          message:" Data Inserted Successfully",
          data: result.rows[0],
         })

     
   }
   catch(err:any)
   {
         res.status(500).json({
          success:false,
          message: err.message
         })
   }
    
})

app.get("/users",async(req ,res)=>
{
  try{

    const result = await pool.query(`SELECT * FROM users`);
    res.status(201).json({
      success:true,
      message: "Users retrieved Successfully",
      data :result.rows,
    });

  }

  catch(err:any)
  {
       res.status(500).json({
        success:false,
        message :err.message,
        details:err
       })
  }
});

app.get("/users/:id", async (req,res) =>
{
  // console.log(req.params.id);
  // res.send({message : " Api is cool........"})

  try
  {
      const result = await pool.query(`SELECT * FROM users WHERE ID = $1`, [req.params.id])

     //console.log(result.rows);

     if(result.rows.length === 0)
     {
      res.status(404).json
      ({
        success : false,
        message: " user not found",
      });
     }

     else
     {
      res.status(200).json
      ({
        success:true,
        message:"User Fetched Successfully",
        data:result.rows[0],
      })
     }
  }

  catch(err:any)
  {
        res.status(500).json({
          success:false,
          message: err.message
         })
  }
})


app.put("/users/:id", async (req,res) =>
{
  // console.log(req.params.id);
  // res.send({message : " Api is cool........"})
   const {name,email} = req.body;
  try
  {
      const result = await pool.query(`UPDATE users SET name=$1,email=$2 WHERE id=$3 RETURNING *`,[name,email,req.params.id])

     //console.log(result.rows);

     if(result.rows.length === 0)
     {
      res.status(404).json
      ({
        success : false,
        message: " user not found",
      });
     }

     else
     {
      res.status(200).json
      ({
        success:true,
        message:"User updated Successfully",
        data:result.rows[0],
      })
     }
  }

  catch(err:any)
  {
        res.status(500).json({
          success:false,
          message: err.message
         })
  }
})


app.delete("/users/:id", async (req,res) =>
{
  // console.log(req.params.id);
  // res.send({message : " Api is cool........"})

  try
  {
      const result = await pool.query(`DELETE FROM users WHERE ID = $1`, [req.params.id])

     //console.log(result.rows);

     if(result.rowCount === 0)
     {
      res.status(404).json
      ({
        success : false,
        message: " user not found",
      });
     }

     else
     {
      res.status(200).json
      ({
        success:true,
        message:"User deleted Successfully",
        data:result.rows,
      })
     }
  }

  catch(err:any)
  {
        res.status(500).json({
          success:false,
          message: err.message
         })
  }
})
// todos crud operation

app.post("/todos", async(req,res) =>
{
  const{user_id,title} = req.body;
  try
  {
        const result = await pool.query(`INSERT INTO todos(user_id,title) VALUES($1,$2) RETURNING *`,[user_id,title])

        res.status(201).json
        ({
          success: true,
          message:"Todo is created",
          data:result.rows[0]
        })
  }

  catch(err:any)
  {
     res.status(500).json
     ({
      success: false,
      message:err.message
     })
  }
})




app.get("/todos",async(req ,res)=>
{
  try{

    const result = await pool.query(`SELECT * FROM todos`);
    res.status(201).json({
      success:true,
      message: "Users retrieved Successfully",
      data :result.rows,
    });

  }

  catch(err:any)
  {
       res.status(500).json({
        success:false,
        message :err.message,
        details:err
       })
  }
});

app.use((req,res)=>
{
  res.status(404).json
  ({
    success: false,
    message:" Route not found",
    path:req.path
  })
})



app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
