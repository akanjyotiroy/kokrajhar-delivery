const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

let orders = [];
let riders = [];

// Customer Booking Page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Rider Dashboard (দুয়োটা লিংকৰে কাম কৰিব)
app.get('/rider', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'rider.html'));
});
app.get('/rider.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'rider.html'));
});

// Admin Dashboard
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});
app.get('/admin.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// অৰ্ডাৰ বুকিং
app.post('/api/book', (req, res) => {
    const { 
        senderName, 
        senderPhone, 
        pickupAddress, 
        receiverName, 
        receiverPhone, 
        dropAddress, 
        distance, 
        paymentAmount, 
        txnId 
    } = req.body;
    
    const totalAmount = Number(paymentAmount) || 50;
    const adminCommission = Math.round(totalAmount * 0.15);
    const riderShare = totalAmount - adminCommission;

    const orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    const newOrder = {
        id: orderId,
        senderName,
        senderPhone,
        pickupAddress,
        receiverName,
        receiverPhone,
        dropAddress,
        distance,
        totalAmount,
        adminCommission,
        riderShare,
        txnId,
        paymentStatus: 'Paid (To Admin)',
        status: 'ৰাইডাৰ বিচৰা হৈছে (Pending Rider)',
        riderName: null,
        riderPhone: null,
        time: new Date().toLocaleTimeString('en-US', { timeZone: 'Asia/Kolkata' }),
        date: new Date().toLocaleDateString('en-US', { timeZone: 'Asia/Kolkata' })
    };

    orders.unshift(newOrder);
    res.json({ success: true, message: 'অৰ্ডাৰ সফলতাৰে গ্ৰহণ কৰা হ’ল!', orderId });
});

// অৰ্ডাৰ তালিকা
app.get('/api/orders', (req, res) => {
    res.json(orders);
});

// ৰাইডাৰ পঞ্জীয়ন
app.post('/api/register-rider', (req, res) => {
    const { name, phone, aadhaar, bankAccount, ifsc, address } = req.body;
    
    if (!name || !phone || !bankAccount || !ifsc) {
        return res.status(400).json({ success: false, message: 'সকলো প্ৰয়োজনীয় তথ্য পূৰণ কৰক!' });
    }

    const existingRider = riders.find(r => r.phone === phone);
    if (existingRider) {
        return res.json({ success: true, message: 'আপুনি ইতিমধ্যে পঞ্জীয়নভুক্ত!', rider: existingRider });
    }

    const newRider = {
        id: 'RIDER-' + Math.floor(100 + Math.random() * 900),
        name,
        phone,
        aadhaar,
        bankAccount,
        ifsc,
        address,
        completedOrders: 0,
        totalEarnings: 0,
        registeredAt: new Date().toLocaleDateString('en-US', { timeZone: 'Asia/Kolkata' })
    };

    riders.push(newRider);
    res.json({ success: true, message: 'ৰাইডাৰ পঞ্জীয়ন সফল হ’ল!', rider: newRider });
});

// ৰাইডাৰ তালিকা
app.get('/api/riders', (req, res) => {
    res.json(riders);
});

// ৰাইডাৰে অৰ্ডাৰ গ্ৰহণ কৰা
app.post('/api/accept-order', (req, res) => {
    const { orderId, riderPhone } = req.body;
    const rider = riders.find(r => r.phone === riderPhone);
    
    if (!rider) {
        return res.status(400).json({ success: false, message: 'প্ৰথমে ৰাইডাৰ হিচাপে পঞ্জীয়ন কৰক!' });
    }

    const order = orders.find(o => o.id === orderId);
    if (!order) {
        return res.status(404).json({ success: false, message: 'অৰ্ডাৰ পোৱা নগ’ল।' });
    }

    if (order.riderName) {
        return res.status(400).json({ success: false, message: 'এই অৰ্ডাৰটো ইতিমধ্যে আন এজন ৰাইডাৰে গ্ৰহণ কৰিছে।' });
    }

    order.status = `ডেলিভাৰী বয় (${rider.name}) গ্ৰহণ কৰিলে`;
    order.riderName = rider.name;
    order.riderPhone = rider.phone;
    
    rider.completedOrders += 1;
    rider.totalEarnings += order.riderShare;

    res.json({ success: true, message: 'অৰ্ডাৰ সফলতাৰে গ্ৰহণ কৰা হ’ল!' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
