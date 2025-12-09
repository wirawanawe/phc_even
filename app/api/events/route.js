import { NextResponse } from 'next/server'
import pool from '@/lib/database.js'

// GET - Get all events
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const search = searchParams.get('search')

    let query = `
      SELECT e.*, 
             u.email as created_by_email,
             COUNT(DISTINCT t.id) as transaction_count,
             SUM(COALESCE(t.total_amount, 0)) as total_revenue
      FROM events e
      LEFT JOIN users u ON e.created_by = u.id
      LEFT JOIN transactions t ON e.id = t.event_id AND t.payment_status = 'paid'
    `
    
    let params = []
    let conditions = []

    if (status) {
      conditions.push('e.status = ?')
      params.push(status)
    }

    if (search) {
      conditions.push('(e.title LIKE ? OR e.description LIKE ? OR e.venue LIKE ?)')
      const searchTerm = `%${search}%`
      params.push(searchTerm, searchTerm, searchTerm)
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ')
    }

    query += ' GROUP BY e.id ORDER BY e.created_at DESC'

    const [rows] = await pool.execute(query, params)

    return NextResponse.json({ 
      success: true, 
      data: rows 
    })
  } catch (error) {
    console.error('Error fetching events:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

// POST - Create new event
export async function POST(request) {
  try {
    const body = await request.json()
    const { 
      title, 
      description, 
      start_date, 
      end_date, 
      venue, 
      address,
      capacity,
      status,
      created_by
    } = body

    // Validate required fields
    if (!title || !start_date || !end_date) {
      return NextResponse.json(
        { success: false, error: 'Title, start date, and end date are required' },
        { status: 400 }
      )
    }

    // Insert event
    const [result] = await pool.execute(`
      INSERT INTO events (
        title, description, start_date, end_date, venue, address,
        capacity, status, created_by
      ) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      title, description || null, start_date, end_date, venue || null,
      address || null, capacity || null, status || 'draft', created_by || null
    ])

    // Fetch the created event
    const [newEvent] = await pool.execute(
      'SELECT * FROM events WHERE id = ?',
      [result.insertId]
    )

    return NextResponse.json({ 
      success: true, 
      message: 'Event created successfully',
      data: newEvent[0]
    })
  } catch (error) {
    console.error('Error creating event:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
