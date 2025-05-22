const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion } = require('mongodb');
require('dotenv').config();
const app = express();
const port = process.env.PORT || 5500;

//
//




const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@phlearner.tk4afnk.mongodb.net/?retryWrites=true&w=majority&appName=PHLearner`;

// const uri = "mongodb+srv://<db_username>:<db_password>@phlearner.tk4afnk.mongodb.net/?retryWrites=true&w=majority&appName=PHLearner";

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const plantsCollection=client.db('plantsDB').collection('plants')

    app.get('/plants', async(req,res)=>{
      // const cursor= plantsCollection.find();
      // const result= await cursor.toArray();
      const result=await plantsCollection.find().toArray();
      res.send(result);
    })

    app.get("/plants/:id", async (req, res) => {
  const id = req.params.id;
  const plant = await db.collection("plants").findOne({ _id: new ObjectId(id) });
  res.send(plant);
});


    app.post('/plants', async(req,res)=>{
      const newPlant =req.body;
      console.log(newPlant);
      const result=await plantsCollection.insertOne(newPlant)
      res.send(result);
    })
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Plant Server is Getting ready')
});

app.listen(port, () => {
  console.log(`Plant server is running on port ${port}`)
});