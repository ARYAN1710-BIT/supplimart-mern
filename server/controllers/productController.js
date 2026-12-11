
import Product from "../models/Product.js";

export const getProducts = async (req, res, next) => {
  try {
    const { search, category } = req.query;

    const filter = { isActive: true };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { brand: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } }
      ];
    }

    if (category) {
      filter.category = category;
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });

    res.json({ success: true, count: products.length, products });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      isActive: true
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found."
      });
    }

    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const {
      name, brand, category, description, size,
      image, costPrice, sellingPrice, stock
    } = req.body;

    if (!name || !brand || !category) {
      return res.status(400).json({
        success: false,
        message: "Name, brand and category are required."
      });
    }

    const cost = Number(costPrice);
    const price = Number(sellingPrice);
    const quantity = Number(stock);

    if (
      !Number.isFinite(cost) || cost < 0 ||
      !Number.isFinite(price) || price < 0 ||
      !Number.isInteger(quantity) || quantity < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter valid cost price, selling price and whole-number stock."
      });
    }

    const product = await Product.create({
      name, brand, category, description, size, image,
      costPrice: cost,
      sellingPrice: price,
      stock: quantity
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully.",
      product
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const allowedFields = [
      "name", "brand", "category", "description", "size",
      "image", "costPrice", "sellingPrice", "stock", "isActive"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.costPrice !== undefined) {
      updates.costPrice = Number(updates.costPrice);
      if (!Number.isFinite(updates.costPrice) || updates.costPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid cost price."
        });
      }
    }

    if (updates.sellingPrice !== undefined) {
      updates.sellingPrice = Number(updates.sellingPrice);
      if (!Number.isFinite(updates.sellingPrice) || updates.sellingPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid selling price."
        });
      }
    }

    if (updates.stock !== undefined) {
      updates.stock = Number(updates.stock);
      if (!Number.isInteger(updates.stock) || updates.stock < 0) {
        return res.status(400).json({
          success: false,
          message: "Stock must be a non-negative whole number."
        });
      }
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found."
      });
    }

    res.json({
      success: true,
      message: "Product updated successfully.",
      product
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    // Soft delete preserves product history for past orders and sales.
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found."
      });
    }

    res.json({
      success: true,
      message: "Product removed from storefront."
    });
  } catch (error) {
    next(error);
  }
};

export const createBulkProducts = async (req, res, next) => {
  try {
    const { products } = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        message: "Provide a non-empty products array."
      });
    }

    if (products.length > 100) {
      return res.status(400).json({
        message: "Maximum 100 products per request."
      });
    }

    const preparedProducts = products.map((product) => ({
      name: product.name?.trim(),
      brand: product.brand?.trim(),
      category: product.category,
      description: product.description || "",
      size: product.size || "",
      image: product.image || "",
      costPrice: Number(product.costPrice),
      sellingPrice: Number(product.sellingPrice),
      stock: Number(product.stock),
      isActive: true
    }));

    for (const product of preparedProducts) {
      if (
        !product.name ||
        !product.brand ||
        !product.category ||
        !Number.isFinite(product.costPrice) ||
        !Number.isFinite(product.sellingPrice) ||
        !Number.isInteger(product.stock) ||
        product.costPrice < 0 ||
        product.sellingPrice < 0 ||
        product.stock < 0
      ) {
        return res.status(400).json({
          message: "One or more products have invalid fields."
        });
      }
    }

    const createdProducts = await Product.insertMany(
      preparedProducts,
      { ordered: true }
    );

    res.status(201).json({
      message: "Products added successfully.",
      count: createdProducts.length,
      products: createdProducts
    });
  } catch (error) {
    next(error);
  }
};
    