const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// HTML পেজ আৰু ষ্টেটিক ফাইলসমূহ পোনপটীয়াকৈ লোড কৰিবলৈ
app.use(express.static(__dirname));

let orders = [];

// গ্ৰাহকৰ বুকিং পেজ
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ৰাইডাৰ ডেশ্ববৰ্ড পেজ
app.get('/rider', (req, res) => {
    res.sendFile(path.join(__dirname, 'rider.html'));
});

// বুকিং এপিআই
app.post('/api/book', (req, res) => {
    const order = {
        id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
        ...req.body,
        status: 'বিচাৰি থকা হৈছে (Pending)',
        time: new Date().toLocaleTimeString()
    };
    orders.push(order);
    res.json({ success: true, message: 'অৰ্ডাৰ সফলতাৰে গ্ৰহণ কৰা হ’ল!', orderId: order.id });
});

// অৰ্ডাৰ লিষ্ট এপিআই
app.get('/api/orders', (req, res) => {
    res.json(orders);
});

// অৰ্ডাৰ গ্ৰহণ এপিআই
app.post('/api/accept-order', (req, res) => {
    const { orderId, riderName, riderPhone } = req.body;
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.status = `ডেলিভাৰী বয় (${riderName}) গ্ৰহণ কৰিলে`;
        order.riderName = riderName;
        order.riderPhone = riderPhone;
        res.json({ success: true, message: 'অৰ্ডাৰ গ্ৰহণ কৰা হ’ল!' });
    } else {
        res.status(404).json({ success: false, message: 'অৰ্ডাৰ পোৱা নগ’ল!' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
