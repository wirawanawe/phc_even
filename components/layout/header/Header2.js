'use client'
import Link from "next/link"
import Menu from "../Menu"
import MobileMenu from "../MobileMenu"
import { useAuth } from "@/contexts/AuthContext"
import { useSiteSettings } from '@/contexts/SiteSettingsContext'
import { useState, useEffect } from "react"

export default function Header2({ scroll, isMobileMenu, handleMobileMenu, isSidebar, handlePopup, handleSidebar }) {
    const { user, isAuthenticated, logout } = useAuth()
    const [showCart, setShowCart] = useState(false)
    const [cartItems, setCartItems] = useState([])
    const [cartItemCount, setCartItemCount] = useState(0)
    const [cartTotal, setCartTotal] = useState(0)
    const { getSetting } = useSiteSettings()
    const logoUrl = getSetting('logo_url', '/assets/images/resources/logo-1.png')

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR'
        }).format(price)
    }



    useEffect(() => {
        const loadCart = () => {
            const savedOrder = localStorage.getItem('ticketOrder')
            if (savedOrder) {
                try {
                    const orderData = JSON.parse(savedOrder)
                    setCartItems(orderData.tickets || [])
                    setCartItemCount(orderData.totalQuantity || 0)
                    setCartTotal(orderData.totalPrice || 0)
                } catch (error) {
                    console.error('Error loading cart:', error)
                }
            }
        }

        loadCart()

        // Listen for storage changes
        const handleStorageChange = () => {
            loadCart()
        }

        // Listen for custom cart update events
        const handleCartUpdate = (event) => {
            const { orderData } = event.detail
            setCartItems(orderData.tickets || [])
            setCartItemCount(orderData.totalQuantity || 0)
            setCartTotal(orderData.totalPrice || 0)
        }

        // Close cart dropdown when clicking outside
        const handleClickOutside = (event) => {
            if (showCart && !event.target.closest('.cart-icon-wrapper')) {
                setShowCart(false)
            }
        }

        window.addEventListener('storage', handleStorageChange)
        window.addEventListener('cartUpdated', handleCartUpdate)
        document.addEventListener('click', handleClickOutside)
        
        // Also listen for localStorage changes in the same tab
        const handleLocalStorageChange = (e) => {
            if (e.key === 'ticketOrder') {
                loadCart()
            }
        }
        window.addEventListener('storage', handleLocalStorageChange)
        
        return () => {
            window.removeEventListener('storage', handleStorageChange)
            window.removeEventListener('storage', handleLocalStorageChange)
            window.removeEventListener('cartUpdated', handleCartUpdate)
            document.removeEventListener('click', handleClickOutside)
        }
    }, [showCart])

    const handleLogout = () => {
        // Clear cart data first
        setCartItems([])
        setCartItemCount(0)
        setCartTotal(0)
        localStorage.removeItem('ticketOrder')
        
        // Then logout
        logout()
    }
    return (

      <header className={`main-header main-header-two ${scroll ? "fixed-header" : ""}`}>
        <nav className="main-menu main-menu-two">
          <div className="main-menu__wrapper">
          <div className="container">
              <div className="main-menu__wrapper-inner">
                <div className="main-menu__left">
                  <div className="main-menu__logo">
                    <Link href="/">
                        <img src={logoUrl} alt="Logo" />
                    </Link>
                  </div>
                </div>
                <div className="main-menu__main-menu-box">
                  <div className="mobile-nav__toggler" onClick={handleMobileMenu}>
                    <i className="fa fa-bars" />
                  </div>
                  <Menu />
                </div>
                <div className="main-menu__right">
                  <div className="main-menu__cart-search-nav-sidebar-icon-and-btn-box">
                    {isAuthenticated && (
                      <div className="cart-icon-wrapper">
                        <button className="cart-icon" onClick={() => setShowCart(!showCart)}>
                          <i className="fa fa-shopping-cart"></i>
                          <span className="cart-count">{cartItemCount}</span>
                        </button>
                        {showCart && (
                          <div className="cart-dropdown">
                            <div className="cart-header">
                              <h4>Shopping Cart</h4>
                              <button className="close-cart" onClick={() => setShowCart(false)}>
                                <i className="fa fa-times"></i>
                              </button>
                            </div>
                            {cartItems.length > 0 ? (
                              <>
                                <div className="cart-items">
                                  {cartItems.map((item, index) => (
                                    <div key={index} className="cart-item">
                                      <div className="item-info">
                                        <h5>{item.name}</h5>
                                        <p>Quantity: {item.quantity}</p>
                                        <p>Price: {formatPrice(item.price)} each</p>
                                      </div>
                                      <div className="item-total">
                                        {formatPrice(item.price * item.quantity)}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                                <div className="cart-total">
                                  <div className="total-row">
                                    <span>Subtotal:</span>
                                    <span>{formatPrice(cartTotal)}</span>
                                  </div>
                                  <div className="total-row">
                                    <span>Processing Fee:</span>
                                    <span>Rp 5.000</span>
                                  </div>
                                  <div className="total-row final-total">
                                    <strong>
                                      <span>Total:</span>
                                      <span>{formatPrice(cartTotal + 5000)}</span>
                                    </strong>
                                  </div>
                                </div>
                                <div className="cart-actions">
                                  <Link href="/checkout" className="checkout-btn" onClick={() => setShowCart(false)}>
                                    <i className="fa fa-shopping-cart"></i>
                                    Checkout
                                  </Link>
                                </div>
                              </>
                            ) : (
                              <div className="empty-cart">
                                <i className="fa fa-shopping-cart"></i>
                                <p>Your cart is empty</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                    {isAuthenticated ? (
                      <div className="user-menu">
                        <span className="user-greeting">Hello, {user?.name || user?.email}</span>
                        <button onClick={handleLogout} className="logout-btn">
                          <i className="fa fa-sign-out-alt"></i> Logout
                        </button>
                      </div>
                    ) : (
                      <div className="auth-buttons">
                        
                      </div>
                    )}
                  </div>
                  <div className="main-menu__btn-box">
                    {isAuthenticated ? (
                      <Link href="/tickets" className="main-menu__btn thm-btn">
                          Buy Ticket <span className="icon-arrow-right"></span>
                      </Link>
                    ) : (
                      <Link href="/login" className="main-menu__btn thm-btn">
                          Login to Buy <span className="icon-arrow-right"></span>
                      </Link>
                    )}
                  </div>
                </div>
                </div>
              </div>
          </div>
        </nav>

        <div className={`stricky-header stricked-menu main-menu main-menu-two ${scroll ? "stricky-fixed" : ""}`}>
            <div className="sticky-header__content" />
            <nav className="main-menu main-menu-two">
                <div className="main-menu__wrapper">
                <div className="container">
                    <div className="main-menu__wrapper-inner">
                        <div className="main-menu__left">
                        <div className="main-menu__logo">
                            <Link href="/">
                                <img src={logoUrl} alt="Logo" />
                            </Link>
                        </div>
                        </div>
                        <div className="main-menu__main-menu-box">
                        <div className="mobile-nav__toggler" onClick={handleMobileMenu}>
                            <i className="fa fa-bars" />
                        </div>
                        <Menu />
                        </div>
                        <div className="main-menu__right">
                        <div className="main-menu__cart-search-nav-sidebar-icon-and-btn-box">
                            {isAuthenticated && (
                              <div className="cart-icon-wrapper">
                                <button className="cart-icon" onClick={() => setShowCart(!showCart)}>
                                  <i className="fa fa-shopping-cart"></i>
                                  <span className="cart-count">{cartItemCount}</span>
                                </button>
                                {showCart && (
                                  <div className="cart-dropdown">
                                    <div className="cart-header">
                                      <h4>Shopping Cart</h4>
                                      <button className="close-cart" onClick={() => setShowCart(false)}>
                                        <i className="fa fa-times"></i>
                                      </button>
                                    </div>
                                    {cartItems.length > 0 ? (
                                      <>
                                        <div className="cart-items">
                                          {cartItems.map((item, index) => (
                                            <div key={index} className="cart-item">
                                              <div className="item-info">
                                                <h5>{item.name}</h5>
                                                <p>Quantity: {item.quantity}</p>
                                                <p>Price: {formatPrice(item.price)} each</p>
                                              </div>
                                              <div className="item-total">
                                                {formatPrice(item.price * item.quantity)}
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                        <div className="cart-total">
                                          <div className="total-row">
                                            <span>Subtotal:</span>
                                            <span>{formatPrice(cartTotal)}</span>
                                          </div>
                                          <div className="total-row">
                                            <span>Processing Fee:</span>
                                            <span>Rp 5.000</span>
                                          </div>
                                          <div className="total-row final-total">
                                            <strong>
                                              <span>Total:</span>
                                              <span>{formatPrice(cartTotal + 5000)}</span>
                                            </strong>
                                          </div>
                                        </div>
                                        <div className="cart-actions">
                                          <Link href="/checkout" className="checkout-btn" onClick={() => setShowCart(false)}>
                                            <i className="fa fa-shopping-cart"></i>
                                            Checkout
                                          </Link>
                                        </div>
                                      </>
                                    ) : (
                                      <div className="empty-cart">
                                        <i className="fa fa-shopping-cart"></i>
                                        <p>Your cart is empty</p>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                            {isAuthenticated ? (
                              <div className="user-menu">
                                <span className="user-greeting">Hello, {user?.name || user?.email}</span>
                                <button onClick={handleLogout} className="logout-btn">
                                  <i className="fa fa-sign-out-alt"></i> Logout
                                </button>
                              </div>
                            ) : (
                              <div className="auth-buttons">
                                
                              </div>
                            )}
                        </div>
                        <div className="main-menu__btn-box">
                            {isAuthenticated ? (
                              <Link href="/tickets" className="main-menu__btn thm-btn">
                                  Buy Ticket <span className="icon-arrow-right"></span>
                              </Link>
                            ) : (
                              <Link href="/login" className="main-menu__btn thm-btn">
                                  Login to Buy <span className="icon-arrow-right"></span>
                              </Link>
                            )}
                        </div>
                        </div>
                        </div>
                    </div>
                </div>
            </nav>
        </div>

      <MobileMenu handleMobileMenu={handleMobileMenu} handleSidebar={handleSidebar} isSidebar={isSidebar} />
      
      <style jsx>{`
        .auth-buttons {
          display: flex;
          align-items: center;
          gap: 15px;
        }
        
        .login-btn, .register-btn {
          padding: 8px 15px;
          border-radius: 5px;
          text-decoration: none;
          font-size: 14px;
          transition: all 0.3s ease;
        }
        
        .login-btn {
          color: #333;
          background: transparent;
          border: 1px solid #ddd;
        }
        
        .login-btn:hover {
          background: #f8f9fa;
          color: #007bff;
        }
        
        .register-btn {
          color: white;
          background: #007bff;
          border: 1px solid #007bff;
        }
        
        .register-btn:hover {
          background: #0056b3;
          border-color: #0056b3;
        }
        
        .user-menu {
          display: flex;
          align-items: center;
          gap: 15px;
        }
        
        .user-greeting {
          color: white;
          font-size: 14px;
          font-weight: 500;
        }
        
        .logout-btn {
          padding: 8px 15px;
          background: transparent;
          border: 1px solid #dc3545;
          color: #dc3545;
          border-radius: 5px;
          cursor: pointer;
          font-size: 14px;
          transition: all 0.3s ease;
        }
        
        .logout-btn:hover {
          background: #dc3545;
          color: white;
        }

        /* Cart Styles */
        .cart-icon-wrapper {
          position: relative;
          margin-right: 20px;
        }

        .cart-icon {
          position: relative;
          background: none;
          border: none;
          color: white;
          font-size: 20px;
          cursor: pointer;
          padding: 8px;
          border-radius: 50%;
          transition: all 0.3s ease;
        }

        .cart-icon:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .cart-count {
          position: absolute;
          top: 0;
          right: 0;
          background: #ff4757;
          color: white;
          font-size: 10px;
          font-weight: bold;
          border-radius: 50%;
          width: 18px;
          height: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cart-dropdown {
          position: absolute;
          top: 100%;
          right: 0;
          width: 350px;
          background: white;
          border-radius: 8px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
          z-index: 1000;
          margin-top: 10px;
          overflow: hidden;
        }

        .cart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px 20px;
          background: #f8f9fa;
          border-bottom: 1px solid #eee;
        }

        .cart-header h4 {
          margin: 0;
          color: #333;
          font-size: 16px;
        }

        .close-cart {
          background: none;
          border: none;
          font-size: 16px;
          cursor: pointer;
          color: #666;
        }

        .cart-items {
          max-height: 300px;
          overflow-y: auto;
          padding: 0 20px;
        }

        .cart-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 15px 0;
          border-bottom: 1px solid #eee;
        }

        .item-info h5 {
          margin: 0 0 5px 0;
          font-size: 14px;
          color: #333;
        }

        .item-info p {
          margin: 2px 0;
          font-size: 12px;
          color: #666;
        }

        .item-total {
          font-weight: bold;
          color: #333;
          font-size: 14px;
        }

        .cart-total {
          padding: 15px 20px;
          background: #f8f9fa;
          border-top: 1px solid #eee;
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          font-size: 14px;
          color: #333;
        }

        .final-total {
          border-top: 1px solid #ddd;
          padding-top: 8px;
          margin-top: 8px;
          font-size: 16px;
        }

        .cart-actions {
          display: flex;
          justify-content: center;
          padding: 15px 20px;
          background: white;
        }

        .checkout-btn {
          padding: 12px 24px;
          background: var(--ef-primary, #6C47FF);
          color: white;
          text-decoration: none;
          text-align: center;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .checkout-btn:hover {
          background: var(--ef-primary-2, #9B8CFF);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(108, 71, 255, 0.3);
        }

        .empty-cart {
          text-align: center;
          padding: 40px 20px;
          color: #666;
        }

        .empty-cart i {
          font-size: 48px;
          margin-bottom: 10px;
          color: #ddd;
        }

        .empty-cart p {
          margin: 0;
          font-size: 14px;
        }
        
        @media (max-width: 768px) {
          .auth-buttons {
            flex-direction: column;
            gap: 10px;
          }
          
          .user-greeting {
            font-size: 12px;
          }
          
          .login-btn, .register-btn, .logout-btn {
            font-size: 12px;
            padding: 6px 12px;
          }

          .cart-dropdown {
            width: 300px;
            right: -50px;
          }
        }
      `}</style>
    </header>
    
    )
}