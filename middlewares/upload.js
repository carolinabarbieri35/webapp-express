import multer from "multer";

// setup dello storage dove salvare i file
const storage = multer.diskStorage({
  destination: "./public/uploads",
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

// definizione middleware upload
const upload = multer({
  storage,
});

export default upload;
