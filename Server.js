const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());
app.use(cors());

// ১. ডাটাবেছ সংযোগ
const MONGO_URI = 'mongodb://127.0.0.1:27017/kokrajhar_delivery';

mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('MongoDB ডাটাবেছ সফলতাৰে সংযোগ হ’ল! (Database Connected)');
}).catch(err => {
  console.log('ডাটাবেছ সংযোগ হোৱা নাই, Local Memory-ত চলিব।');
});

// ২. ডাটাবেছ স্কিমা
const OrderSchema = new mongoose.Schema({
  trackingId: { type: String, required: true, unique: true },
  senderName: String,
  pickupAddress: String,
  receiverName: String,
  dropAddress: String,
  distanceKm: Number,
  totalFare: Number,
  otp: String,
  status: { type: String, default: 'CONFIRMED' },
  createdAt: { type: Date, default: Date.now }
});

const Order = mongoose.model('Order', OrderSchema);

// ফলবেক মেমৰী
let fallbackOrders = [];

// ৩. হোম ৰুট
app.get('/', (req, res) => {
  res.send('কোকৰাঝাৰ ডেলিভাৰী ছাৰ্ভাৰ আৰু ডাটাবেছ সক্ৰিয় হৈ আছে!');
});

// ৪. পাৰ্চেল বুকিং API
app.post('/api/parcels/book', async (req, res) => {
  try {
    const { senderName, pickupAddress, receiverName, dropAddress, distanceKm } = req.body;
    const dist = Number(distanceKm) || 2;
    const totalFare = dist <= 2 ? 40 : 40 + ((dist - 2) * 10);
    const trackingId = 'KKR' + Math.floor(100000 + Math.random() * 900000);
    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    const orderData = {
      trackingId,
      senderName,
      pickupAddress,
      receiverName,
      dropAddress,
      distanceKm: dist,
      totalFare,
      otp,
      status: 'CONFIRMED'
    };

    if (mongoose.connection.readyState === 1) {
      const newOrder = new Order(orderData);
      await newOrder.save();
    } else {
      fallbackOrders.unshift(orderData);
    }

    res.status(201).json({
      success: true,
      message_as: "পাৰ্চেল সফলতাৰে বুক কৰা হ’ল!",
      data: orderData
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ৫. পাৰ্চেল ট্ৰেকিং API
app.get('/api/parcels/track/:trackingId', async (req, res) => {
  try {
    let parcel;
    if (mongoose.connection.readyState === 1) {
      parcel = await Order.findOne({ trackingId: req.params.trackingId });
    } else {
      parcel = fallbackOrders.find(o => o.trackingId === req.params.trackingId);
    }

    if (!parcel) {
      return res.status(404).json({ success: false, message: "Invalid Tracking ID!" });
    }
    res.json({ success: true, data: parcel });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ৬. ৰাইডাৰৰ বাবে অৰ্ডাৰ তালিকা API
app.get('/api/parcels/available-orders', async (req, res) => {
  try {
    let pendingOrders;
    if (mongoose.connection.readyState === 1) {
      pendingOrders = await Order.find({ status: { $ne: 'DELIVERED' } }).sort({ createdAt: -1 });
    } else {
      pendingOrders = fallbackOrders.filter(o => o.status !== 'DELIVERED');
    }
    res.json({ success: true, data: pendingOrders });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ৭. OTP পৰীক্ষা কৰি ডেলিভাৰী সম্পন্ন কৰা API
app.post('/api/parcels/complete-delivery', async (req, res) => {
  try {
    const { trackingId, enteredOtp } = req.body;
    let parcel;

    if (mongoose.connection.readyState === 1) {
      parcel = await Order.findOne({ trackingId });
    } else {
      parcel = fallbackOrders.find(o => o.trackingId === trackingId);
    }

    if (!parcel) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (parcel.otp !== enteredOtp) {
      return res.status(400).json({ success: false, message: "ভুল OTP!" });
    }

    if (mongoose.connection.readyState === 1) {
      parcel.status = 'DELIVERED';
      await parcel.save();
    } else {
      parcel.status = 'DELIVERED';
    }

    res.json({ success: true, message: "ডেলিভাৰী সফলতাৰে সম্পন্ন হ'ল!" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ছাৰ্ভাৰ পোৰ্ট
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});