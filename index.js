const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();
const app = express();
const port = process.env.PORT || 5500;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB URI and client setup
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@phlearner.tk4afnk.mongodb.net/?retryWrites=true&w=majority&appName=PHLearner`;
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

    // Get all plants
    app.get('/plants', async (req, res) => {
      const result = await plantsCollection.find().toArray();
      res.send(result);
    });

    // Get single plant by ID
    app.get('/plants/:id', async (req, res) => {
      const id = req.params.id;
      const result = await plantsCollection.findOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    // Add new plant
    app.post('/plants', async (req, res) => {
      const newPlant = req.body;
      const result = await plantsCollection.insertOne(newPlant);
      res.send(result);
    });

    // Update existing plant
    app.put('/plants/:id', async (req, res) => {
      const id = req.params.id;
      const updatedPlant = req.body;

      const result = await plantsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatedPlant }
      );
      res.send(result);
    });

    // Delete a plant
    app.delete('/plants/:id', async (req, res) => {
      const id = req.params.id;
      const result = await plantsCollection.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    await client.db("admin").command({ ping: 1 });
    console.log("Connected to MongoDB!");
  } catch (err) {
    console.error("MongoDB connection error:", err);
  }
}

run().catch(console.dir);

// Root route
app.get('/', (req, res) => {
  res.send('Plant Server is Ready!');
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});