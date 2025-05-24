const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();
const app = express();
const port = process.env.PORT || 5500;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB URI
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@phlearner.tk4afnk.mongodb.net/?retryWrites=true&w=majority&appName=PHLearner`;

// MongoClient setup
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();
    const plantsCollection = client.db('plantsDB').collection('plants');

    // ✅ GET all plants or filtered by email
    app.get('/plants', async (req, res) => {
      const email = req.query.email;
      let query = {};
      if (email) {
        query = { userEmail: email };
      }
      const result = await plantsCollection.find(query).toArray();
      res.send(result);
    });

    // ✅ GET single plant by ID
    app.get('/plants/:id', async (req, res) => {
      const id = req.params.id;
      const result = await plantsCollection.findOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    // ✅ POST a new plant
    app.post('/plants', async (req, res) => {
      const newPlant = req.body;
      const result = await plantsCollection.insertOne(newPlant);
      res.send(result);
    });

    // ✅ DELETE a plant by ID
    app.delete('/plants/:id', async (req, res) => {
      const id = req.params.id;
      const result = await plantsCollection.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    // PUT/UPDATE a plant by ID
    app.put('/plants/:id', async (req, res) => {
      const id = req.params.id;
      const updatedPlant = req.body;
      const filter = { _id: new ObjectId(id) };
      const updateDoc = {
        $set: {
          name: updatedPlant.name,
          category: updatedPlant.category,
          careLevel: updatedPlant.careLevel,
          healthStatus: updatedPlant.healthStatus,
          image: updatedPlant.image,
          userName: updatedPlant.userName,
          userEmail: updatedPlant.userEmail
        }
      };
      const result = await plantsCollection.updateOne(filter, updateDoc);
      res.send(result);
    });

    // Connection confirmation
    await client.db("admin").command({ ping: 1 });
    console.log("Connected to MongoDB Atlas");
  } finally {
    // You can keep the connection open for dev
    // await client.close();
  }
}
run().catch(console.dir);

// Root Route
app.get('/', (req, res) => {
  res.send('Plant Server is running!');
});

// Server Listening
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});