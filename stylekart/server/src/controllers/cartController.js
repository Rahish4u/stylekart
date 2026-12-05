import Cart from '../models/cart.js';
import Product from '../models/product.js';

// Format cart items along with calculated total amount
const buildCartView = async (userId) => {
  const cart = await Cart.findOne({ userId }).populate('items.productId');
  const items = (cart?.items || [])
    .filter((i) => i.productId && i.productId.isActive)
    .map((i) => ({
      product: i.productId,
      quantity: i.quantity,
      lineTotal: i.productId.price * i.quantity,
      available: i.productId.stock >= i.quantity,
    }));
  const total = items.reduce((sum, i) => sum + i.lineTotal, 0);
  return { items, total };
};

export const getCart = async (req, res) => {
  try {
    res.json(await buildCartView(req.user._id));
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
};

export const addToCart = async (req, res) => {
  try {
    const { productId } = req.body;
    const quantity = Number(req.body.quantity) || 1;

    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) cart = new Cart({ userId: req.user._id, items: [] });

    const existing = cart.items.find((i) => i.productId.equals(productId));
    const newQty = (existing ? existing.quantity : 0) + quantity;

    if (quantity < 1 || newQty > product.stock) {
      return res.status(400).json({ message: `Only ${product.stock} in stock` });
    }

    if (existing) existing.quantity = newQty;
    else cart.items.push({ productId, quantity });

    await cart.save();
    res.json(await buildCartView(req.user._id));
  } catch (error) {
    res.status(400).json({ message: 'Invalid request' });
  }
};

export const updateCartItem = async (req, res) => {
  try {
    const quantity = Number(req.body.quantity);
    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (!quantity || quantity < 1 || quantity > product.stock) {
      return res.status(400).json({ message: `Quantity must be 1 to ${product.stock}` });
    }

    const cart = await Cart.findOne({ userId: req.user._id });
    const item = cart?.items.find((i) => i.productId.equals(req.params.productId));
    if (!item) return res.status(404).json({ message: 'Item not in cart' });

    item.quantity = quantity;
    await cart.save();
    res.json(await buildCartView(req.user._id));
  } catch (error) {
    res.status(400).json({ message: 'Invalid request' });
  }
};

export const removeFromCart = async (req, res) => {
  try {
    await Cart.updateOne(
      { userId: req.user._id },
      { $pull: { items: { productId: req.params.productId } } }
    );
    res.json(await buildCartView(req.user._id));
  } catch (error) {
    res.status(400).json({ message: 'Invalid request' });
  }
};