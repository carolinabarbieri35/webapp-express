import prisma from "../libs/prismaClient.js";

// Utilities
const sendError = (res, status, message) =>
  res.status(status).json({
    error: message,
  });

const isStringValid = (value) =>
  typeof value === "string" && value.trim() !== "";

// Index
export async function index(req, res) {
  const limit = req.query.limit;
  // Select
  const products = await prisma.product.findMany({
    select: {
      id: true,
      name: true,
      price: true,
    },
    where: {
      isActive: true,
    },
    take: limit ? Number(limit) : undefined,
    orderBy: {
      id: "desc",
    },
  });

  res.json(products);
}
// Show
export async function show(req, res) {
  const id = Number(req.params.id);

  // Validazione formato numerico id
  if (!Number.isInteger(id)) {
    return sendError(res, 400, "Invalid product id");
  }
  const product = await prisma.product.findUnique({
    where: {
      id,
    },
    // join e possiamo aggiungere omit se vogliamo escludere delle colonne
    include: {
      category: true,
    },
  });

  // Validazione esistenza prodotto
  if (!product) {
    return sendError(res, 404, "Product not found");
  }

  res.json(product);
}

export async function store(req, res) {
  const { name, description, price, images, isActive, categoryId } = req.body;

  const image = req.file ? `uploads/${req.file.filename}` : null;

  // Validazione campi obbligatori
  if (!isStringValid(name) || !isStringValid(description)) {
    return sendError(res, 400, "Name and description data are required");
  }

  // Validazione id categoria
  // Select * from category where id = categoryId
  const category = await prisma.category.findUnique({
    where: {
      id: Number(categoryId),
    },
  });
  if (!category) {
    return sendError(res, 400, "Category id not valid");
  }

  const newProduct = await prisma.product.create({
    data: {
      name,
      description,
      price,
      images,
      isActive: isActive === "true",
      categoryId: Number(categoryId),
    },
  });
  res.status(201).json(newProduct);
}

export async function update(req, res) {
  const id = Number(req.params.id);

  // validazione id
  if (!Number.isInteger(id)) {
    return res.status(400).json({
      error: "Invalid product id",
    });
  }

  const { name, description, price, images, isActive, categoryId } = req.body;

  const image = req.file ? `uploads/${req.file.filename}` : undefined;

  // Validazione esistenza prodotte da modificare
  const product = await prisma.product.findUnique({
    where: {
      id,
    },
  });
  if (!product) {
    return sendError(res, 404, "Product not found");
  }

  // Validazione se la categoria esiste
  if (categoryId !== undefined) {
    const category = await prisma.category.findUnique({
      where: {
        id: Number(categoryId),
      },
    });
    if (!category) {
      return sendError(res, 400, "Category id not valid");
    }
  }

  const updatedProduct = await prisma.product.update({
    where: {
      id,
    },
    data: {
      name,
      description,
      price,
      images,
      isActive: isActive ? isActive === "true" : undefined,
      categoryId: categoryId ? Number(categoryId) : undefined,
    },
  });
  res.json(updatedProduct);
}

export async function destroy(req, res) {
  const id = Number(req.params.id);

  // Validazione id
  if (!Number.isInteger(id)) {
    return sendError(res, 400, "Invalid product id");
  }
  // Validazione esistenza prodotto
  const product = await prisma.product.findUnique({
    where: {
      id,
    },
  });
  if (!product) {
    return sendError(res, 404, "Product not found");
  }

  await prisma.product.delete({
    where: {
      id,
    },
  });

  res.sendStatus(204);
}
