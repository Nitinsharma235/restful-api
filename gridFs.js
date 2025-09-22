const express = require('express');
const { MongoClient, GridFSBucket } = require('mongodb');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();


const storage = multer.diskStorage({
  destination:  'uploads',
  filename: function (req, file, cb) {
    cb(null, file.fieldname + '-' + Date.now() + file.originalname ); 
  }
});

const upload = multer({ storage: storage });


const url = 'mongodb://localhost:27017';
const dbName = 'filedb';

let db, bucket, FileData;


MongoClient.connect(url)
  .then(client => {
    db = client.db(dbName);
    bucket = new GridFSBucket(db, { bucketName: 'fs' });
    FileData = db.collection('FileData');
    console.log('MongoDB connected');
  })
  .catch(err => console.error('Mongo error:', err));

app.post('/upload', upload.single('myfile'), async (req, res) => {
  try {
    console.log("req.files",req.files);
    const { originalname, mimetype, size, filename } = req.file;
    const filePath = path.join(__dirname, 'uploads', filename);

    const existingFile = await FileData.findOne({ originalname, size });

    if (existingFile) {
      fs.unlinkSync(filePath); 
      return res.send(`File already exists with id: ${existingFile.id}`);
    }

    const uploadStream = bucket.openUploadStream(originalname, { contentType: mimetype });
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(uploadStream)
      .on('error', (err) => {
        console.error('GridFS error:', err);
        res.status(500).send('Upload error');
      })
      .on('finish', async () => {

        const count = await FileData.countDocuments();
        const newId = count + 1;

        const metadata = {
          id: newId,
          originalname,
          mimetype,
          size,
          gridfs_id: uploadStream.id,
          uploadDate: new Date(),
        };

        await FileData.insertOne(metadata);
        fs.unlinkSync(filePath);

        res.send(`New file uploaded with id: ${newId}`);
        });

  } catch (err) {
    console.error('Error uploading file:', err);
    res.status(500).send('Internal server error');
  }
});

app.get('/upload', async(req,res) => {
  try {
    const files = await FileData.find().toArray();

    if (!files.length) {
      return res.status(404).send("File not found");
    }

    res.json(files);

  } catch (err) {
    console.error(" error:", err.message);
    res.status(500).send("error retriving files");
  }
})

app.get('/download/:id', async (req, res) => {
  const customId = parseInt(req.params.id);

  try {
    const fileMeta = await FileData.findOne({ id: customId });

    if (!fileMeta) {
      return res.status(404).send("File not found");
    }

    const downloadStream = bucket.openDownloadStream(fileMeta.gridfs_id);

    downloadStream.on("error", (err) => {
      console.error("Download stream error:", err);
      res.status(500).send("Error while downloading file");
    });

    downloadStream.pipe(res);
  } catch (err) {
    console.error("Download error:", err.message);
    res.status(500).send("Server error");
  }
});

app.listen(4040, () => {
  console.log('Server running on http://localhost:4040');
});


