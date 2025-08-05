// Simulated Payment Gateway Service (like Razorpay)
class PaymentService {
  constructor() {
    this.apiKey = 'rzp_test_demo_key'; // Demo key
    this.baseUrl = 'https://api.razorpay.com/v1'; // Demo URL
  }

  // Simulate payment order creation
  async createOrder(orderData) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (Math.random() < 0.95) { // 95% success rate
          const order = {
            id: `order_${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
            amount: orderData.amount * 100, // Amount in paise
            currency: orderData.currency || 'INR',
            receipt: orderData.receipt || `receipt_${Date.now()}`,
            status: 'created',
            created_at: Date.now(),
            notes: orderData.notes || {}
          };
          resolve(order);
        } else {
          reject(new Error('Payment order creation failed'));
        }
      }, 1000); // Simulate network delay
    });
  }

  // Simulate payment processing
  async processPayment(paymentData) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (Math.random() < 0.90) { // 90% success rate
          const payment = {
            id: `pay_${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
            order_id: paymentData.orderId,
            status: 'captured',
            amount: paymentData.amount,
            currency: paymentData.currency || 'INR',
            method: paymentData.method,
            created_at: Date.now(),
            captured: true,
            notes: paymentData.notes || {},
            fee: Math.round(paymentData.amount * 0.02), // 2% gateway fee
            tax: Math.round(paymentData.amount * 0.18), // 18% GST
          };
          resolve(payment);
        } else {
          const errorTypes = [
            'PAYMENT_FAILED',
            'INSUFFICIENT_FUNDS',
            'CARD_DECLINED',
            'NETWORK_ERROR'
          ];
          const randomError = errorTypes[Math.floor(Math.random() * errorTypes.length)];
          reject(new Error(randomError));
        }
      }, 2000); // Simulate payment processing time
    });
  }

  // Simulate payment verification
  async verifyPayment(paymentId, signature) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (Math.random() < 0.98) { // 98% verification success
          resolve({
            verified: true,
            paymentId,
            signature,
            timestamp: Date.now()
          });
        } else {
          reject(new Error('Payment verification failed'));
        }
      }, 500);
    });
  }

  // Simulate refund processing
  async processRefund(paymentId, amount, reason = 'Customer request') {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (Math.random() < 0.95) { // 95% refund success
          const refund = {
            id: `rfnd_${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
            payment_id: paymentId,
            amount: amount,
            currency: 'INR',
            status: 'processed',
            reason: reason,
            created_at: Date.now(),
            processed_at: Date.now() + 300000, // 5 minutes later
          };
          resolve(refund);
        } else {
          reject(new Error('Refund processing failed'));
        }
      }, 1500);
    });
  }

  // Get payment methods (simulated)
  getPaymentMethods() {
    return [
      {
        id: 'card',
        name: 'Credit/Debit Card',
        icon: '💳',
        description: 'Visa, Mastercard, RuPay, AMEX',
        fee: 2.0, // 2% fee
        processing_time: '2-3 seconds'
      },
      {
        id: 'upi',
        name: 'UPI',
        icon: '📱',
        description: 'Google Pay, PhonePe, Paytm, BHIM',
        fee: 0, // No fee
        processing_time: '5-10 seconds'
      },
      {
        id: 'netbanking',
        name: 'Net Banking',
        icon: '🏦',
        description: 'All major banks supported',
        fee: 1.0, // 1% fee
        processing_time: '30-60 seconds'
      },
      {
        id: 'wallet',
        name: 'Digital Wallet',
        icon: '👛',
        description: 'Paytm, Amazon Pay, Mobikwik',
        fee: 1.5, // 1.5% fee
        processing_time: '2-5 seconds'
      },
      {
        id: 'emi',
        name: 'EMI',
        icon: '📊',
        description: 'No cost EMI available',
        fee: 0, // No fee for EMI
        processing_time: '10-30 seconds'
      }
    ];
  }

  // Calculate total amount with fees and taxes
  calculateTotalAmount(baseAmount, paymentMethod = 'upi') {
    const methods = this.getPaymentMethods();
    const method = methods.find(m => m.id === paymentMethod) || methods[0];
    
    const gatewayFee = Math.round(baseAmount * (method.fee / 100));
    const gst = Math.round((baseAmount + gatewayFee) * 0.18); // 18% GST
    const convenienceFee = Math.round(baseAmount * 0.02); // 2% convenience fee
    
    return {
      baseAmount,
      gatewayFee,
      convenienceFee,
      gst,
      totalAmount: baseAmount + gatewayFee + convenienceFee + gst,
      breakdown: {
        tickets: baseAmount,
        'Gateway Fee': gatewayFee,
        'Convenience Fee': convenienceFee,
        'GST (18%)': gst
      }
    };
  }

  // Simulate webhook for payment status updates
  simulateWebhook(paymentId, eventType = 'payment.captured') {
    return new Promise((resolve) => {
      setTimeout(() => {
        const webhook = {
          id: `whook_${Date.now()}`,
          entity: 'webhook',
          event: eventType,
          payment: {
            id: paymentId,
            status: eventType.split('.')[1],
            updated_at: Date.now()
          },
          created_at: Date.now()
        };
        resolve(webhook);
      }, Math.random() * 5000 + 1000); // Random delay 1-6 seconds
    });
  }
}

// Export singleton instance
export const paymentService = new PaymentService();

// Export individual methods for convenience
export const {
  createOrder,
  processPayment,
  verifyPayment,
  processRefund,
  getPaymentMethods,
  calculateTotalAmount
} = paymentService;