'use client'
import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Layout from '@/components/layout/Layout'
import { useAuth } from '@/contexts/AuthContext'

export default function OrderSuccess() {
  const [order, setOrder] = useState(null)
  const { isAuthenticated } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }

    if (!orderId) {
      router.push('/tickets')
      return
    }

    // Get order details
    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]')
    const foundOrder = orders.find(o => o.id === parseInt(orderId))
    
    if (foundOrder) {
      setOrder(foundOrder)
    } else {
      router.push('/tickets')
    }
  }, [isAuthenticated, orderId, router])

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(price)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (!order) {
    return (
      <Layout breadcrumbTitle="Order Success">
        <div className="container">
          <div className="text-center py-5">
            <h3>Loading...</h3>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout breadcrumbTitle="Order Confirmation">
      <section className="contact-page">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-xl-8">
              <div className="order-success-content">
                <div className="success-icon text-center mb-4">
                  <i className="fa fa-check-circle" style={{ fontSize: '80px', color: '#28a745' }}></i>
                </div>
                
                <div className="section-title text-center">
                  <h2 className="section-title__title">Order Confirmed!</h2>
                  <p className="section-title__text">
                    Thank you for your purchase. Your tickets have been confirmed.
                  </p>
                </div>

                <div className="order-details">
                  <div className="order-info-box">
                    <h4>Order Information</h4>
                    <div className="info-grid">
                      <div className="info-item">
                        <strong>Order ID:</strong> #{order.id}
                      </div>
                      <div className="info-item">
                        <strong>Order Date:</strong> {formatDate(order.orderDate)}
                      </div>
                      <div className="info-item">
                        <strong>Payment Method:</strong> {order.paymentMethod.replace('_', ' ').toUpperCase()}
                      </div>
                      <div className="info-item">
                        <strong>Status:</strong> 
                        <span className="status-badge confirmed">CONFIRMED</span>
                      </div>
                    </div>
                  </div>

                  <div className="customer-info-box">
                    <h4>Customer Information</h4>
                    <div className="info-grid">
                      <div className="info-item">
                        <strong>Name:</strong> {order.customerInfo.firstName} {order.customerInfo.lastName}
                      </div>
                      <div className="info-item">
                        <strong>Email:</strong> {order.customerInfo.email}
                      </div>
                      <div className="info-item">
                        <strong>Phone:</strong> {order.customerInfo.phone}
                      </div>
                      <div className="info-item">
                        <strong>Address:</strong> {order.customerInfo.address}, {order.customerInfo.city} {order.customerInfo.postalCode}
                      </div>
                    </div>
                  </div>

                  <div className="tickets-info-box">
                    <h4>Ticket Details</h4>
                    <div className="tickets-list">
                      {order.tickets.map((ticket, index) => (
                        <div key={index} className="ticket-item">
                          <div className="ticket-info">
                            <h5>{ticket.name}</h5>
                            <p>Quantity: {ticket.quantity}</p>
                            <p>Price per ticket: {formatPrice(ticket.price)}</p>
                          </div>
                          <div className="ticket-total">
                            {formatPrice(ticket.price * ticket.quantity)}
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="order-total">
                      <div className="total-row">
                        <span>Subtotal:</span>
                        <span>{formatPrice(order.totalPrice)}</span>
                      </div>
                      <div className="total-row">
                        <span>Processing Fee:</span>
                        <span>Rp 5.000</span>
                      </div>
                      <div className="total-row final-total">
                        <strong>
                          <span>Total Paid:</span>
                          <span>{formatPrice(order.totalPrice + 5000)}</span>
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="next-steps-box">
                    <h4>What's Next?</h4>
                    <ul className="next-steps-list">
                      <li>
                        <i className="fa fa-envelope"></i>
                        You will receive a confirmation email with your e-tickets within 5 minutes.
                      </li>
                      <li>
                        <i className="fa fa-mobile"></i>
                        Please bring your e-ticket (printed or on mobile) to the event.
                      </li>
                      <li>
                        <i className="fa fa-id-card"></i>
                        Don't forget to bring a valid ID for verification.
                      </li>
                      <li>
                        <i className="fa fa-clock"></i>
                        Arrive 30 minutes early for smooth check-in.
                      </li>
                    </ul>
                  </div>

                  <div className="action-buttons text-center">
                    <Link href="/tickets" className="thm-btn mr-3">
                      Buy More Tickets <span className="icon-arrow-right"></span>
                    </Link>
                    <Link href="/" className="thm-btn thm-btn--outline">
                      Back to Home
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        .order-success-content {
          padding: 40px 0;
        }
        
        .order-info-box,
        .customer-info-box,
        .tickets-info-box,
        .next-steps-box {
          background: #f8f9fa;
          padding: 30px;
          border-radius: 10px;
          margin-bottom: 30px;
        }
        
        .order-info-box h4,
        .customer-info-box h4,
        .tickets-info-box h4,
        .next-steps-box h4 {
          margin-bottom: 20px;
          color: #000000 !important;
          border-bottom: 2px solid #007bff;
          padding-bottom: 10px;
        }
        
        .info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 15px;
        }
        
        .info-item {
          padding: 10px 0;
          color: #000000 !important;
        }
        
        .status-badge {
          padding: 5px 15px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: bold;
          margin-left: 10px;
          color: #000000 !important;
        }
        
        .status-badge.confirmed {
          background: #d4edda;
          color: #155724;
        }
        
        .ticket-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 20px 0;
          border-bottom: 1px solid #eee;
        }
        
        .ticket-item:last-child {
          border-bottom: none;
        }
        
        .ticket-info h5 {
          margin-bottom: 5px;
          font-size: 16px;
          color: #000000 !important;
        }
        
        .ticket-info p {
          margin: 2px 0;
          font-size: 14px;
          color: #000000 !important;
        }
        
        .ticket-total {
          font-weight: 600;
          font-size: 16px;
          color: #000000 !important;
        }
        
        .order-total {
          margin-top: 20px;
          padding-top: 20px;
          border-top: 2px solid #ddd;
        }
        
        .total-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
          color: #000000 !important;
        }
        
        .final-total {
          font-size: 18px;
          border-top: 1px solid #ddd;
          padding-top: 10px;
          margin-top: 10px;
          color: #000000 !important;
        }
        
        .next-steps-list {
          list-style: none;
          padding: 0;
          color: #000000 !important;
        }
        
        .next-steps-list li {
          padding: 10px 0;
          display: flex;
          align-items: flex-start;
        }
        
        .next-steps-list li i {
          color: #007bff;
          margin-right: 15px;
          margin-top: 3px;
          width: 20px;
        }
        
        .action-buttons {
          margin-top: 40px;
        }
        
        .action-buttons .thm-btn {
          margin: 0 10px;
        }
        
        .thm-btn--outline {
          background: transparent;
          color: #007bff;
          border: 2px solid #007bff;
        }
        
        .thm-btn--outline:hover {
          background: #007bff;
          color: white;
        }
      `}</style>
    </Layout>
  )
}
