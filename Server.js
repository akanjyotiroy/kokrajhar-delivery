app.post('/api/book', (req, res) => {
    const { senderName, senderPhone, pickupAddress, pickupCoords, receiverName, receiverPhone, dropAddress, dropCoords, distance, paymentAmount, txnId } = req.body;
    
    const totalAmount = Number(paymentAmount) || 50;
    const adminCommission = Math.round(totalAmount * 0.15);
    const riderShare = totalAmount - adminCommission;

    const orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    const newOrder = {
        id: orderId,
        senderName,
        senderPhone,
        pickupAddress,
        pickupCoords,
        receiverName,
        receiverPhone,
        dropAddress,
        dropCoords,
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
    res.json({ success: true, message: 'অৰ্ডাৰ গ্ৰহণ কৰা হ’ল!', orderId });
});
