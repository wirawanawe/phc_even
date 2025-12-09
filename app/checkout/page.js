'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Layout from '@/components/layout/Layout'
import { useAuth } from '@/contexts/AuthContext'

export default function Checkout() {
  const [orderData, setOrderData] = useState(null)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    paymentMethod: 'credit_card'
  })
  const [loading, setLoading] = useState(false)
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }

    const savedOrder = localStorage.getItem('ticketOrder')
    if (!savedOrder) {
      router.push('/tickets')
      return
    }

    const order = JSON.parse(savedOrder)
    setOrderData(order)
    
    // Pre-fill form with user data
    if (user) {
      setFormData(prev => ({
        ...prev,
        email: user.email,
        firstName: user.name?.split(' ')[0] || '',
        lastName: user.name?.split(' ').slice(1).join(' ') || '',
        phone: user.phone || ''
      }))
    }
  }, [user, isAuthenticated, router])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(price)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Get participant data for current user
      const participantResponse = await fetch(`/api/participants?user_id=${user.id}`)
      const participantData = await participantResponse.json()
      const participant = participantData.data?.[0]

      // Prepare transaction data
      const transactionData = {
        user_id: user.id,
        participant_id: participant?.id || null,
        event_id: 3, // Using the Tech Conference 2024 event from database
        ticket_type_id: orderData.tickets[0].id, // Using the ticket type ID from the order
        quantity: orderData.totalQuantity,
        total_amount: orderData.totalPrice + 5000, // Including processing fee
        payment_method: formData.paymentMethod,
        billing_info: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          postalCode: formData.postalCode
        },
        notes: `Order for ${orderData.totalQuantity} tickets`
      }

      // Save transaction to database
      const transactionResponse = await fetch('/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(transactionData)
      })

      const transactionResult = await transactionResponse.json()

      if (!transactionResponse.ok) {
        throw new Error(transactionResult.error || 'Failed to save transaction')
      }

      // Create order object for localStorage (for display purposes)
      const order = {
        id: transactionResult.transactionId,
        userId: user.id,
        tickets: orderData.tickets,
        totalPrice: orderData.totalPrice,
        totalQuantity: orderData.totalQuantity,
        customerInfo: formData,
        status: 'confirmed',
        orderDate: new Date().toISOString(),
        paymentMethod: formData.paymentMethod,
        transactionId: transactionResult.transactionId,
        orderNumber: transactionResult.orderNumber
      }

      // Save order to localStorage for display
      const existingOrders = JSON.parse(localStorage.getItem('userOrders') || '[]')
      existingOrders.push(order)
      localStorage.setItem('userOrders', JSON.stringify(existingOrders))
      
      // Clear the current order
      localStorage.removeItem('ticketOrder')
      
      // Redirect to success page
      router.push(`/order-success?orderId=${order.id}`)
    } catch (error) {
      console.error('Payment error:', error)
      alert('Payment failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!orderData) {
    return (
      <Layout breadcrumbTitle="Checkout">
        <div className="container">
          <div className="text-center py-5">
            <h3>Loading...</h3>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout breadcrumbTitle="Checkout">
      <section className="contact-page checkout-modern">
        <div className="container">
          {/* Progress Steps */}
          <div className="checkout-steps">
            <div className="step completed">
              <span className="bullet">1</span>
              <span className="label">Tickets</span>
            </div>
            <div className="connector" />
            <div className="step active">
              <span className="bullet">2</span>
              <span className="label">Checkout</span>
            </div>
            <div className="connector" />
            <div className="step">
              <span className="bullet">3</span>
              <span className="label">Success</span>
            </div>
          </div>

          <div className="row">
            <div className="col-xl-8">
              <div className="contact-page__form form-card">
                <div className="section-title modern">
                  <h2 className="section-title__title gradient-title">Billing Information</h2>
                  <p className="section-title__text subtle">We will send your e-tickets to this email and phone number</p>
                </div>
                
                <form onSubmit={handleSubmit} className="contact-form-validated">
                  {/* Personal Information Section */}
                  <div className="form-section">
                    <h5 className="section-subtitle">Personal Information</h5>
                    <div className="row">
                      <div className="col-xl-6">
                        <div className="contact-form__input-box">
                          <label htmlFor="firstName">First Name *</label>
                          <input
                            type="text"
                            id="firstName"
                            name="firstName"
                            placeholder="Enter your first name"
                            required
                            value={formData.firstName}
                            onChange={handleChange}
                          />
                        </div>
                      </div>
                      <div className="col-xl-6">
                        <div className="contact-form__input-box">
                          <label htmlFor="lastName">Last Name *</label>
                          <input
                            type="text"
                            id="lastName"
                            name="lastName"
                            placeholder="Enter your last name"
                            required
                            value={formData.lastName}
                            onChange={handleChange}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Contact Information Section */}
                  <div className="form-section">
                    <h5 className="section-subtitle">Contact Information</h5>
                    <div className="row">
                      <div className="col-xl-6">
                        <div className="contact-form__input-box">
                          <label htmlFor="email">Email Address *</label>
                          <input
                            type="email"
                            id="email"
                            name="email"
                            placeholder="your.email@example.com"
                            required
                            value={formData.email}
                            onChange={handleChange}
                          />
                        </div>
                      </div>
                      <div className="col-xl-6">
                        <div className="contact-form__input-box">
                          <label htmlFor="phone">Phone Number *</label>
                          <input
                            type="tel"
                            id="phone"
                            name="phone"
                            placeholder="+62 812-3456-7890"
                            required
                            value={formData.phone}
                            onChange={handleChange}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Address Information Section */}
                  <div className="form-section">
                    <h5 className="section-subtitle">Address Information</h5>
                    <div className="row">
                      <div className="col-xl-12">
                        <div className="contact-form__input-box">
                          <label htmlFor="address">Full Address *</label>
                          <input
                            type="text"
                            id="address"
                            name="address"
                            placeholder="Enter your complete address"
                            required
                            value={formData.address}
                            onChange={handleChange}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-xl-6">
                        <div className="contact-form__input-box">
                          <label htmlFor="city">City *</label>
                          <input
                            type="text"
                            id="city"
                            name="city"
                            placeholder="Enter your city"
                            required
                            value={formData.city}
                            onChange={handleChange}
                          />
                        </div>
                      </div>
                      <div className="col-xl-6">
                        <div className="contact-form__input-box">
                          <label htmlFor="postalCode">Postal Code *</label>
                          <input
                            type="text"
                            id="postalCode"
                            name="postalCode"
                            placeholder="12345"
                            required
                            value={formData.postalCode}
                            onChange={handleChange}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="payment-methods mt-4">
                    <h4 className="text-black !important">Payment Method</h4>
                    <div className="payment-options cards">
                      <label className={`pay-card ${formData.paymentMethod === 'credit_card' ? 'active' : ''}`} htmlFor="credit_card">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="paymentMethod"
                          id="credit_card"
                          value="credit_card"
                          checked={formData.paymentMethod === 'credit_card'}
                          onChange={handleChange}
                        />
                        <div className="content">
                          <span className="title">Credit Card</span>
                          <span className="hint">Visa, Mastercard, JCB</span>
                        </div>
                      </label>

                      <label className={`pay-card ${formData.paymentMethod === 'bank_transfer' ? 'active' : ''}`} htmlFor="bank_transfer">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="paymentMethod"
                          id="bank_transfer"
                          value="bank_transfer"
                          checked={formData.paymentMethod === 'bank_transfer'}
                          onChange={handleChange}
                        />
                        <div className="content">
                          <span className="title">Bank Transfer</span>
                          <span className="hint">BCA, BNI, Mandiri</span>
                        </div>
                      </label>

                      <label className={`pay-card ${formData.paymentMethod === 'e_wallet' ? 'active' : ''}`} htmlFor="e_wallet">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="paymentMethod"
                          id="e_wallet"
                          value="e_wallet"
                          checked={formData.paymentMethod === 'e_wallet'}
                          onChange={handleChange}
                        />
                        <div className="content">
                          <span className="title">E-Wallet</span>
                          <span className="hint">OVO, GoPay, Dana</span>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="col-xl-12 mt-4">
                    <div className="contact-form__btn-box">
                      <button
                        type="submit"
                        className="thm-btn contact-form__btn pay-btn"
                        disabled={loading}
                      >
                        {loading ? 'Processing Payment...' : `Pay ${formatPrice(orderData.totalPrice)}`}
                        <span className="icon-arrow-right"></span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>

            <div className="col-xl-4">
              <div className="checkout-summary">
                <h4>Order Summary</h4>
                <div className="summary-items">
                  {orderData.tickets.map((ticket, index) => (
                    <div key={index} className="summary-item">
                      <div className="item-details">
                        <h5>{ticket.name}</h5>
                        <p>Quantity: {ticket.quantity}</p>
                        <p>Price: {formatPrice(ticket.price)} each</p>
                      </div>
                      <div className="item-total">
                        {formatPrice(ticket.price * ticket.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="summary-total">
                  <div className="total-row">
                    <span>Subtotal:</span>
                    <span>{formatPrice(orderData.totalPrice)}</span>
                  </div>
                  <div className="total-row">
                    <span>Processing Fee:</span>
                    <span>Rp 5.000</span>
                  </div>
                  <div className="total-row final-total">
                    <strong>
                      <span>Total:</span>
                      <span>{formatPrice(orderData.totalPrice + 5000)}</span>
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {orderData && (
        <div className="floating-pay">
          <div className="floating-pay__content">
            <div className="info">
              <span className="label">To pay</span>
              <strong className="value">{formatPrice(orderData.totalPrice)}</strong>
              <span className="qty">({orderData.totalQuantity} tickets)</span>
            </div>
            <button
              type="button"
              onClick={handleSubmit}
              className="thm-btn floating-pay__btn"
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Pay Now'}
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        :root { --ef-primary: #6C47FF; --ef-primary-2: #9B8CFF; --ef-ring: rgba(108,71,255,0.25); }

        .checkout-modern { position: relative; }
        .gradient-title { color: #111827; font-weight: 700; }
        .section-title.modern .subtle { color: #6b7280; }

        /* Steps */
        .checkout-steps { display: flex; align-items: center; justify-content: center; gap: 10px; margin: 10px 0 30px; }
        .checkout-steps .step { display: flex; align-items: center; gap: 8px; color: #9ca3af; font-weight: 600; }
        .checkout-steps .bullet { width: 28px; height: 28px; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; border: 2px solid #e5e7eb; }
        .checkout-steps .connector { width: 48px; height: 2px; background: #e5e7eb; }
        .checkout-steps .step.active { color: #111827; }
        .checkout-steps .step.active .bullet { border-color: var(--ef-primary); background: linear-gradient(90deg, var(--ef-primary), var(--ef-primary-2)); color: #fff; }
        .checkout-steps .step.completed { color: #10b981; }
        .checkout-steps .step.completed .bullet { border-color: #10b981; background: #10b981; color: #fff; }

        /* Form card */
        .form-card { background: #fff; border: 1px solid #eee; border-radius: 16px; padding: 24px; box-shadow: 0 12px 32px rgba(0,0,0,0.06); }
        
        /* Form sections */
        .form-section { margin-bottom: 32px; }
        .form-section:last-child { margin-bottom: 0; }
        .section-subtitle { 
          color: #374151; 
          font-weight: 600; 
          font-size: 16px; 
          margin-bottom: 16px; 
          padding-bottom: 8px; 
          border-bottom: 2px solid #f3f4f6; 
          position: relative; 
        }
        .section-subtitle::after { 
          content: ''; 
          position: absolute; 
          bottom: -2px; 
          left: 0; 
          width: 40px; 
          height: 2px; 
          background: var(--ef-primary); 
        }
        
        /* Input styling */
        .contact-form__input-box { margin-bottom: 16px; }
        .contact-form__input-box label { 
          display: block; 
          margin-bottom: 6px; 
          font-weight: 500; 
          color: #374151; 
          font-size: 14px; 
        }
        .contact-form__input-box input { 
          border-radius: 12px; 
          border: 1px solid #e5e7eb; 
          height: 48px; 
          padding: 12px 16px; 
          width: 100%; 
          font-size: 14px; 
          transition: all 0.2s ease; 
        }
        .contact-form__input-box input:focus { 
          outline: none; 
          border-color: var(--ef-primary); 
          box-shadow: 0 0 0 4px var(--ef-ring); 
        }
        .contact-form__input-box input::placeholder { 
          color: #9ca3af; 
        }

        /* Payment options as cards */
        .payment-methods { color: #000000 !important; border: 1px dashed #e5e7eb; padding: 18px; border-radius: 12px; background: #fafafa; }
        .payment-methods h4 { color: #000000 !important; font-weight: 600; margin-bottom: 16px; }
        .payment-options.cards { display: grid; grid-template-columns: 1fr; gap: 10px; }
        .pay-card { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border: 1px solid #e5e7eb; border-radius: 12px; background: #fff; cursor: pointer; transition: border-color .2s ease, box-shadow .2s ease; }
        .pay-card:hover { border-color: #d1d5db; box-shadow: 0 4px 14px rgba(0,0,0,0.06); }
        .pay-card.active { border-color: var(--ef-primary); box-shadow: 0 0 0 6px var(--ef-ring); }
        .pay-card .form-check-input { margin: 0 6px 0 0; }
        .pay-card .content { display: flex; flex-direction: column; }
        .pay-card .title { font-weight: 700; }
        .pay-card .hint { font-size: 12px; color: #6b7280; }

        /* Summary */
        .checkout-summary { background: #ffffff; padding: 30px; border-radius: 16px; position: sticky; top: 20px; border: 1px solid #eee; box-shadow: 0 12px 32px rgba(0,0,0,0.06); }
        .checkout-summary h4 { color: #000000 !important; font-weight: 700; }
        .summary-item { padding: 20px 0; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: flex-start; }
        .item-details h5 { margin-bottom: 5px; font-size: 16px; color: #000000 !important; }
        .item-details p { margin: 2px 0; font-size: 14px; color: #000000 !important; }
        .item-total { font-weight: 600; font-size: 16px; color: #000000 !important; }
        .summary-total { margin-top: 20px; padding-top: 20px; border-top: 2px solid #ddd; }
        .total-row { display: flex; justify-content: space-between; margin-bottom: 10px; color: #000000 !important; }
        .final-total { font-size: 18px; border-top: 1px solid #ddd; padding-top: 10px; margin-top: 10px; color: #000000 !important; }

        /* Buttons */
        .pay-btn { border-radius: 12px; background-image: linear-gradient(90deg, var(--ef-primary), var(--ef-primary-2)); 
        border: 1px solid #000000 !important;
        color: #ffffff !important; }

        /* Floating pay bar (mobile) */
        .floating-pay { position: sticky; bottom: 20px; z-index: 30; display: none; }
        .floating-pay__content { margin: 0 auto; max-width: 720px; display: flex; align-items: center; justify-content: space-between; gap: 16px; background: #111827; color: #fff; border-radius: 14px; padding: 14px 16px; box-shadow: 0 20px 50px rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.08); }
        .floating-pay .label { color: #d1d5db; font-size: 12px; text-transform: uppercase; letter-spacing: .08em; }
        .floating-pay .value { font-size: 18px; margin: 0 8px; color: #ffffff; }
        .floating-pay .qty { color: #9ca3af; font-size: 12px; }
        .floating-pay__btn { background: linear-gradient(90deg, var(--ef-primary), var(--ef-primary-2)); border: none; padding: 10px 16px; border-radius: 10px; color: #ffffff !important; }
        @media (max-width: 991px) { .floating-pay { display: block; } }
      `}</style>
    </Layout>
  )
}
