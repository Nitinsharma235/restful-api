# File Upload and Metadata API

## Overview
This project demonstrates file upload and metadata management using **Node.js**, **Express**, and optionally **MongoDB GridFS**.

---

## app.js (Local File Storage)

- **POST `/files`**  
  - Upload a file to the server.  
  - Server saves the file in the `uploads/` folder.  
  - Stores metadata (name, size, id, path) in `metadata.json`.

- **GET `/files`**  
  - Returns a list of uploaded files along with their metadata.

- **GET `/files/:id`**  
  - Returns the file for download based on the given `id`.  

---

## gridFs.js (MongoDB GridFS Storage)

- **POST `/upload`**  
  - Upload a file and stream it into MongoDB GridFS.  
  - Stores metadata in the `FileData` collection.

- **GET `/upload`**  
  - Returns metadata of all files stored in MongoDB `FileData` collection.

- **GET `/download/:id`**  
  - Checks metadata by `id`.  
  - Streams the file from GridFS to the client if it exists.  

---

## Notes
- `app.js` demonstrates **local file storage**.  
- `gridFs.js` demonstrates **database-backed file storage** using **GridFS**.  
- Metadata is used to track uploaded files for download and management.  
