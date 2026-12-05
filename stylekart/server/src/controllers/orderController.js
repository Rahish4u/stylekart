import Cart from '../models/cart.js';
import Product from '../models/product.js';
import Order from '../models/order.js';

// Create an order from the user's cart using fresh DB price and atomic stock checks
export const createOrder = async (req, res) => {
  const { shippingAddress } = req.body;
  if (!shippingAddress?.fullName || !shippingAddress?.phone || !shippingAddress?.line1 ||
      !shippingAddress?.city || !shippingAddress?.state || !shippingAddress?.pincode) {
    return res.status(400).json({ message: 'Complete shipping address is required' });
  }

  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ message: 'Cart is empty' });
  }

  const reserved = []; // Track decremented stock for rollback on failure
  const lines = [];

  try {
    for (const item of cart.items) {
      // Atomically decrement stock only when sufficient active inventory exists
      const product = await Product.findOneAndUpdate(
        { _id: item.productId, isActive: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!product) {
        throw new Error('STOCK');
      }
      reserved.push({ id: product._id, qty: item.quantity });
      lines.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      });
    }

    const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
    const order = await Order.create({
      userId: req.user._id,
      items: lines,
      total,
      shippingAddress,
    });

    cart.items = [];
    await cart.save();

    res.status(201).json(order);
  } catch (error) {
    // Roll back stock deductions if a later item or order step fails
    await Promise.all(
      reserved.map((r) => Product.updateOne({ _id: r.id }, { $inc: { stock: r.qty } }))
    );
    if (error.message === 'STOCK') {
      return res.status(409).json({ message: 'An item is out of stock. Please review your cart.' });
    }
    res.status(500).json({ message: 'Something went wrong' });
  }
};

// Fetch orders placed by the logged-in user
export const myOrders = async (req, res) => {
  const orders = await Order.find({ userId: req.user._id }).sort('-createdAt');
  res.json(orders);
};

// Fetch a single order by ID (scoped to owner unless admin)
export const getOrder = async (req, res) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role !== 'admin') filter.userId = req.user._id; // Restrict non-admins to their own orders
    const order = await Order.findOne(filter);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: 'Invalid order id' });
  }
};

// Simulated payment flow for testing without an external gateway
export const payOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.paymentStatus === 'paid') return res.status(400).json({ message: 'Already paid' });
    if (order.status === 'cancelled') return res.status(400).json({ message: 'Order is cancelled' });

    order.paymentStatus = 'paid';
    order.status = 'confirmed';
    await order.save();
    res.json({ message: 'Payment successful (sandbox)', order });
  } catch (error) {
    res.status(400).json({ message: 'Invalid request' });
  }
};

// Restore product stock for all items in an order
const restoreStock = (order) =>
  Promise.all(
    order.items.map((i) => Product.updateOne({ _id: i.productId }, { $inc: { stock: i.quantity } }))
  );

// Cancel a placed or confirmed order and restock items
export const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!['placed', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ message: 'Order cannot be cancelled now' });
    }
    order.status = 'cancelled';
    await order.save();
    await restoreStock(order);
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: 'Invalid request' });
  }
};

// Admin order management endpoints
export const allOrders = async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const orders = await Order.find(filter).populate('userId', 'name email').sort('-createdAt');
  res.json(orders);
};

// Update order status and restore stock when transitioning to cancelled
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid status' });

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status === 'cancelled') {
      return res.status(400).json({ message: 'Cancelled order cannot be changed' });
    }
    if (status === 'cancelled') await restoreStock(order);

    order.status = status;
    await order.save();
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: 'Invalid request' });
  }
};