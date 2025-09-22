const express = require('express');
const multer = require('multer');
const fs = require('fs');
const app = express();
const path = require('path');
const PORT = 4040;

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
    const data = req.file;
    let fileData = fs.readFileSync('metadata.json','utf8')
    if (!fileData){
        fileData = "[]";
    }
    let metadata =JSON.parse( fileData);
    data.id = metadata.length + 1;
    metadata.push(data);
    const jsonData = JSON.stringify(metadata, null, 2); 

    fs.writeFile('metadata.json', jsonData, (err) => {
        if (err) {
            console.error('Error writing file:', err);
            return res.status(500).json({ message: 'failed to save metadata' });
        } 
        
    });
    res.status(201).json(data);
});

app.get('/files', (req,res) => {

    let uploadedFiles = fs.readdirSync('./uploads');

    let metadata = JSON.parse(fs.readFileSync('metadata.json','utf-8'));

    res.json({
        metadata:metadata,
        uploadedFiles: uploadedFiles,
    })
})


app.get('/files/:id', (req, res) => {
    const fileId = Number(req.params.id);
    const files = JSON.parse(fs.readFileSync('metadata.json','utf-8'));
    const file = files.find(f => f.id === fileId);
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

});
app.listen(PORT, () => {
    console.log(`Server running on port http://localhost:${PORT}`);
})

