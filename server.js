const express = require('express');
const multer = require('multer');
const fs = require('fs');
const app = express();
const path = require('path');
const PORT = 4040;
const { MongoClient } = require('mongodb');

const mongoUrl = "mongodb://localhost:27017";
const client = new MongoClient(mongoUrl);


app.use(express.json());

const storage = multer.diskStorage({
    destination: './uploads',
    filename: function (req, file, cb){
        cb(null, file.fieldname + '-' + Date.now() + file.originalname );
    }
});

const upload = multer ({
    storage:storage,
    limits: { fileSize: 1024*1024*10 }
});
 

app.post('/files',upload.single('myfile'),( req, res) => {
    // console.log(req.file);
    const data = {...req.file};
    
    async function run() {
        try {  
            await client.connect();
            console.log("Connected to MongoDB");

            const db = client.db("metadb");
            const collection = db.collection("FileData");
            console.log("cFA",await collection.find().toArray());
            const existing = await collection.find().toArray();
            data.id = existing.length + 1;
    
            const result = await collection.insertOne(data);

            console.log("Inserted document ID:", result.insertedId);2

            res.status(201).json({
                message: "File uploaded",
                id: data.id,
                mongoId: result.insertedId,
                file: data
            });

        } catch (err) {
            console.error("Error:", err);
        } finally {
            await client.close(); 
        }
    }
       
    run();
});
    
app.get('/files', (req,res) => {

    async function run() {
        try {  
            await client.connect();
            console.log("Connected to MongoDB");

            const db = client.db("metadb");
            const collection = db.collection("FileData");
            // console.log("cFA",await collection.find().toArray());
            const metadata = await collection.find().toArray();

            res.json({
                metadata:metadata,
            })

        } catch (err) {
            console.error("Error:", err);
        } finally {
            await client.close(); 
        }
        }
       
        run();
})


app.get('/files/:id', (req, res) => {
    const fileId = Number(req.params.id);

    async function run(){
        try {
            await client.connect();
            const db = client.db("metadb");
            const files = db.collection("FileData");
            const file = await files.findOne({ id: fileId});
            console.log("file ::",file);
            if(!file){
                return res.status(404).json({ message: 'file not found'});
            }
            if(!file.path){
                return res.status(500).json({ message: 'filepath not found'});
            }
            filePath = path.join(__dirname,file.path);
            res.download(filePath, (err) => {
            if (err) {
                console.error('Error downloading file:', err);
                res.status(500).send('Error downloading file');
            }
           });
        } catch (err) {
            console.error("error:",err);
        } finally {
            await client.close();
        }
    }
    
    run();

});
app.listen(PORT, () => {
    console.log(`Server running on port http://localhost:${PORT}`);
})

