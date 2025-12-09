'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Layout from '@/components/layout/Layout'
import { useAuth } from '@/contexts/AuthContext'

const defaultTicketTypes = [
  {
    id: 1,
    name: 'Regular Ticket',
    price: 150000,
    description: 'Access to all main events and networking sessions',
    features: ['Main Event Access', 'Networking Sessions', 'Welcome Kit', 'Lunch & Coffee Breaks']
  },
  {
    id: 2,
    name: 'VIP Ticket',
    price: 300000,
    description: 'Premium access with exclusive benefits',
    features: ['All Regular Features', 'VIP Seating', 'Exclusive Meet & Greet', 'Premium Welcome Kit', 'VIP Lounge Access']
  },
  {
    id: 3,
    name: 'Student Ticket',
    price: 75000,
    description: 'Special pricing for students with valid ID',
    features: ['Main Event Access', 'Networking Sessions', 'Student Welcome Kit', 'Coffee Breaks']
  }
]

export default function Tickets() {
  const [selectedTickets, setSelectedTickets] = useState({})
  const [ticketTypes, setTicketTypes] = useState(defaultTicketTypes)
  const [loading, setLoading] = useState(true)
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()

  // Load ticket types from API and cart data from localStorage on component mount
  useEffect(() => {
    async function loadTicketTypes() {
      try {
        const response = await fetch('/api/ticket-types')
        const data = await response.json()
        
        if (data.success && data.data.length > 0) {
          // Map database ticket types to include features
          const mappedTicketTypes = data.data.map(ticket => ({
            ...ticket,
            features: getTicketFeatures(ticket.name)
          }))
          setTicketTypes(mappedTicketTypes)
        }
      } catch (error) {
        console.error('Error loading ticket types:', error)
        // Fallback to default ticket types
      } finally {
        setLoading(false)
      }
    }

    // Load cart data from localStorage
    const savedOrder = localStorage.getItem('ticketOrder')
    if (savedOrder) {
      try {
        const orderData = JSON.parse(savedOrder)
        const ticketsMap = {}
        orderData.tickets.forEach(ticket => {
          ticketsMap[ticket.id] = ticket.quantity
        })
        setSelectedTickets(ticketsMap)
      } catch (error) {
        console.error('Error loading cart data:', error)
      }
    }

    loadTicketTypes()
  }, [])

  // Helper function to get features based on ticket name
  const getTicketFeatures = (ticketName) => {
    const featureMap = {
      'Regular Ticket': ['Main Event Access', 'Networking Sessions', 'Welcome Kit', 'Lunch & Coffee Breaks'],
      'VIP Ticket': ['All Regular Features', 'VIP Seating', 'Exclusive Meet & Greet', 'Premium Welcome Kit', 'VIP Lounge Access'],
      'Student Ticket': ['Main Event Access', 'Networking Sessions', 'Student Welcome Kit', 'Coffee Breaks'],
      'Early Bird': ['Early Bird Pricing', 'Main Event Access', 'Networking Sessions', 'Welcome Kit'],
      'Regular': ['Main Event Access', 'Networking Sessions', 'Welcome Kit', 'Coffee Breaks']
    }
    return featureMap[ticketName] || ['Event Access', 'Networking Sessions', 'Welcome Kit']
  }

  const handleQuantityChange = (ticketId, quantity) => {
    let newSelected
    if (quantity === 0) {
      newSelected = { ...selectedTickets }
      delete newSelected[ticketId]
    } else {
      newSelected = {
        ...selectedTickets,
        [ticketId]: quantity
      }
    }
    
    setSelectedTickets(newSelected)
    
    // Save to localStorage immediately
    const orderData = {
      tickets: Object.entries(newSelected).map(([ticketId, quantity]) => {
        const ticket = ticketTypes.find(t => t.id === parseInt(ticketId))
        return {
          ...ticket,
          quantity
        }
      }),
      totalPrice: Object.entries(newSelected).reduce((total, [ticketId, quantity]) => {
        const ticket = ticketTypes.find(t => t.id === parseInt(ticketId))
        return total + (ticket.price * quantity)
      }, 0),
      totalQuantity: Object.values(newSelected).reduce((total, quantity) => total + quantity, 0)
    }
    
    localStorage.setItem('ticketOrder', JSON.stringify(orderData))
    
    // Trigger custom event to update navbar cart immediately
    window.dispatchEvent(new CustomEvent('cartUpdated', { 
      detail: { orderData } 
    }))
    
    // Also dispatch a storage event manually for the same tab
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'ticketOrder',
      newValue: JSON.stringify(orderData),
      oldValue: null,
      url: window.location.href
    }))
  }

  const getTotalPrice = () => {
    return Object.entries(selectedTickets).reduce((total, [ticketId, quantity]) => {
      const ticket = ticketTypes.find(t => t.id === parseInt(ticketId))
      return total + (ticket.price * quantity)
    }, 0)
  }

  const getTotalQuantity = () => {
    return Object.values(selectedTickets).reduce((total, quantity) => total + quantity, 0)
  }

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    
    if (getTotalQuantity() === 0) {
      alert('Please select at least one ticket')
      return
    }

    const orderData = {
      tickets: Object.entries(selectedTickets).map(([ticketId, quantity]) => {
        const ticket = ticketTypes.find(t => t.id === parseInt(ticketId))
        return {
          ...ticket,
          quantity
        }
      }),
      totalPrice: getTotalPrice(),
      totalQuantity: getTotalQuantity()
    }

    localStorage.setItem('ticketOrder', JSON.stringify(orderData))
    router.push('/checkout')
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(price)
  }

  if (loading) {
    return (
      <Layout breadcrumbTitle="Buy Tickets">
        <div className="container">
          <div className="text-center py-5">
            <h3>Loading tickets...</h3>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout breadcrumbTitle="Buy Tickets">
      <section className="pricing-one tickets-modern">
        <div className="container">
          <div className="section-title text-center modern-header">
            <span className="eyebrow">Tickets</span>
            <h2 className="section-title__title gradient-title text-white">Choose Your Ticket</h2>
            <p className="section-title__text subtle">Select the perfect ticket type for your event experience</p>
          </div>

          <div className="row">
            {ticketTypes.map((ticket) => (
              <div key={ticket.id} className="col-xl-4 col-lg-6 col-md-6">
                <div className={`pricing-one__single ticket-card ${ticket.id === 2 ? 'popular' : ''}`}>
                  <div className="pricing-one__single-inner text-black">
                    <div className="ticket-card__header">
                      <h3 className="pricing-one__title">{ticket.name}</h3>
                    </div>
                    <div className="pricing-one__price modern-price">
                      <span className="pricing-one__price-currency">Rp</span>
                      {ticket.price.toLocaleString('id-ID')}
                      <span className="per">/pass</span>
                    </div>
                    <p className="pricing-one__text">{ticket.description}</p>
                    <ul className="pricing-one__points list-unstyled">
                      {ticket.features.map((feature, index) => (
                        <li key={index}>
                          <div className="icon">
                            <i className="fa fa-check"></i>
                          </div>
                          <div className="text">
                            <p>{feature}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                    
                    <div className="pricing-one__quantity-box mt-4">
                      <label className="pricing-one__quantity-label">Quantity</label>
                      <div className="quantity-input modern-qty">
                        <button
                          type="button"
                          aria-label="Decrease"
                          className="quantity-btn minus"
                          onClick={() => handleQuantityChange(ticket.id, Math.max(0, (selectedTickets[ticket.id] || 0) - 1))}
                        >
                          <i className="fa fa-minus"></i>
                        </button>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={selectedTickets[ticket.id] || 0}
                          onChange={(e) => handleQuantityChange(ticket.id, parseInt(e.target.value) || 0)}
                          className="quantity-input-field"
                        />
                        <button
                          type="button"
                          aria-label="Increase"
                          className="quantity-btn plus"
                          onClick={() => handleQuantityChange(ticket.id, Math.min(10, (selectedTickets[ticket.id] || 0) + 1))}
                        >
                          <i className="fa fa-plus"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>


        </div>


      </section>

      <style jsx>{`
        :root {
          --ef-primary: #6C47FF;
          --ef-primary-2: #9B8CFF;
          --ef-surface: #ffffff;
          --ef-muted: #6b7280;
          --ef-ring: rgba(108,71,255,0.25);
        }

        .tickets-modern { position: relative; overflow: hidden; }
        .tickets-modern::before { content: ''; position: absolute; inset: -20% -10% auto -10%; height: 320px; background: radial-gradient(1200px 240px at 50% 50%, rgba(108,71,255,0.15), transparent 60%); pointer-events: none; }

        .modern-header .eyebrow { display: inline-block; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: var(--ef-primary); background: rgba(108,71,255,.08); padding: 6px 10px; border-radius: 999px; margin-bottom: 10px; }
        .gradient-title { color: #111827; font-weight: 700; }
        .modern-header .subtle { color: #6b7280; }

        /* Make all pricing cards the same height */
        .pricing-one .row { align-items: stretch; }
        .pricing-one .row > [class*="col-"] { display: flex; }
        .pricing-one__single { display: flex; width: 100%; }
        .pricing-one__single-inner { display: flex; flex-direction: column; flex: 1; border: 1px solid #eee; border-radius: 16px; background: var(--ef-surface); box-shadow: 0 10px 30px rgba(0,0,0,0.06); padding: 24px; transition: transform .25s ease, box-shadow .25s ease; position: relative; }
        .ticket-card .pricing-one__single-inner:hover { transform: translateY(-4px); box-shadow: 0 14px 40px rgba(0,0,0,0.09); }
        .ticket-card.popular .pricing-one__single-inner { border-color: #eee; box-shadow: 0 10px 30px rgba(0,0,0,0.06); }

        .ticket-card__header { display: block; margin-bottom: 16px; }
        .modern-price { font-weight: 800; font-size: 28px; letter-spacing: -0.02em; text-align: center; margin-bottom: 16px; }
        .modern-price .per { font-size: 12px; color: #9ca3af; margin-left: 6px; font-weight: 600; }
        
        /* Remove any background elements behind VIP price */
        .ticket-card.popular .pricing-one__price::before,
        .ticket-card.popular .pricing-one__price::after,
        .ticket-card.popular .modern-price::before,
        .ticket-card.popular .modern-price::after { display: none !important; }

        /* Force black text color inside ticket cards */
        .pricing-one__single-inner,
        .pricing-one__title,
        .pricing-one__price,
        .pricing-one__price span,
        .pricing-one__text,
        .pricing-one__points li .text p { color: #111827 !important; }
        .pricing-one__points li .icon { color: #10b981 !important; }
        .pricing-one__points li .icon i { color: #10b981 !important; }

        .quantity-input { display: flex; align-items: center; justify-content: center; margin-top: 10px; }
        .modern-qty { gap: 8px; }
        .quantity-btn { width: 38px; height: 38px; border: 1px solid #e5e7eb; background: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center; font-weight: 600; border-radius: 10px; transition: background .2s ease, transform .1s ease, border-color .2s ease, box-shadow .2s ease; }
        .quantity-btn:hover { background: #f8f9fb; border-color: #d1d5db; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
        .quantity-btn:active { transform: scale(0.97); }
        .quantity-input-field { width: 72px; height: 40px; text-align: center; border: 1px solid #e5e7eb; border-radius: 12px; outline: none; transition: box-shadow .2s ease, border-color .2s ease; font-weight: 700; }
        .quantity-input-field:focus { border-color: var(--ef-primary); box-shadow: 0 0 0 6px var(--ef-ring); }
        .pricing-one__quantity-label { font-weight: 700; margin-bottom: 8px; display: block; color: #111827; }
      `}</style>
    </Layout>
  )
}
