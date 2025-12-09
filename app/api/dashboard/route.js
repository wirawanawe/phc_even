import { NextResponse } from 'next/server'
import pool from '@/lib/database.js'

// GET - Get dashboard statistics
export async function GET(request) {
  try {
    // Get total participants
    const [participantsResult] = await pool.execute(`
      SELECT COUNT(*) as total FROM participants
    `)
    const totalParticipants = participantsResult[0]?.total || 0

    // Get total transactions
    const [transactionsResult] = await pool.execute(`
      SELECT COUNT(*) as total FROM transactions
    `)
    const totalTransactions = transactionsResult[0]?.total || 0

    // Get total revenue (sum of all paid transactions)
    const [revenueResult] = await pool.execute(`
      SELECT COALESCE(SUM(total_amount), 0) as total_revenue 
      FROM transactions 
      WHERE payment_status = 'paid'
    `)
    const totalRevenue = parseFloat(revenueResult[0]?.total_revenue || 0)

    // Get total tickets sold
    const [ticketsResult] = await pool.execute(`
      SELECT COALESCE(SUM(quantity), 0) as total_tickets 
      FROM transactions 
      WHERE payment_status = 'paid'
    `)
    const totalTickets = parseInt(ticketsResult[0]?.total_tickets || 0)

    // Get total users
    const [usersResult] = await pool.execute(`
      SELECT COUNT(*) as total FROM users
    `)
    const totalUsers = usersResult[0]?.total || 0

    // Get total events
    const [eventsResult] = await pool.execute(`
      SELECT COUNT(*) as total FROM events
    `)
    const totalEvents = eventsResult[0]?.total || 0

    // Get total media
    const [mediaResult] = await pool.execute(`
      SELECT COUNT(*) as total FROM media
    `)
    const totalMedia = mediaResult[0]?.total || 0

    // Get recent transactions (last 10)
    const [recentTransactions] = await pool.execute(`
      SELECT t.*, 
             u.email as user_email,
             p.first_name, p.last_name,
             e.title as event_title,
             tt.name as ticket_type_name,
             tt.price as ticket_price
      FROM transactions t
      LEFT JOIN users u ON t.user_id = u.id
      LEFT JOIN participants p ON t.participant_id = p.id
      LEFT JOIN events e ON t.event_id = e.id
      LEFT JOIN ticket_types tt ON t.ticket_type_id = tt.id
      ORDER BY t.created_at DESC
      LIMIT 10
    `)

    // Get recent participants (last 10)
    const [recentParticipants] = await pool.execute(`
      SELECT p.*, u.email, u.role 
      FROM participants p 
      LEFT JOIN users u ON p.user_id = u.id 
      ORDER BY p.created_at DESC
      LIMIT 10
    `)

    // Get transactions by status
    const [transactionsByStatus] = await pool.execute(`
      SELECT payment_status, COUNT(*) as count, SUM(total_amount) as total
      FROM transactions
      GROUP BY payment_status
    `)

    // Get transactions by month (last 6 months)
    const [transactionsByMonth] = await pool.execute(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as count,
        SUM(total_amount) as total
      FROM transactions
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month ASC
    `)

    // Get top events by ticket sales
    const [topEvents] = await pool.execute(`
      SELECT 
        e.id,
        e.title,
        e.start_date,
        COUNT(t.id) as transaction_count,
        SUM(t.quantity) as tickets_sold,
        SUM(t.total_amount) as revenue
      FROM events e
      LEFT JOIN transactions t ON e.id = t.event_id AND t.payment_status = 'paid'
      GROUP BY e.id, e.title, e.start_date
      ORDER BY tickets_sold DESC
      LIMIT 5
    `)

    return NextResponse.json({ 
      success: true, 
      data: {
        statistics: {
          totalParticipants,
          totalTransactions,
          totalRevenue,
          totalTickets,
          totalUsers,
          totalEvents,
          totalMedia
        },
        recentTransactions,
        recentParticipants,
        transactionsByStatus,
        transactionsByMonth,
        topEvents
      }
    })
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

