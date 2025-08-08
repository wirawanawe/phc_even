import { NextResponse } from 'next/server'
import pool from '@/lib/database.js'

// GET - Get all ticket types or filter by event_id
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const eventId = searchParams.get('event_id')
    const isActive = searchParams.get('active')
    
    let query = `
      SELECT tt.*, e.title as event_title, e.start_date, e.end_date, e.venue
      FROM ticket_types tt
      LEFT JOIN events e ON tt.event_id = e.id
      WHERE 1=1
    `
    const params = []
    
    if (eventId) {
      query += ' AND tt.event_id = ?'
      params.push(eventId)
    }
    
    if (isActive !== null) {
      query += ' AND tt.is_active = ?'
      params.push(isActive === 'true')
    }
    
    query += ' ORDER BY tt.price ASC'
    
    const [rows] = await pool.execute(query, params)
    
    return NextResponse.json({ 
      success: true, 
      data: rows 
    })
  } catch (error) {
    console.error('Error fetching ticket types:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

// POST - Create new ticket type
export async function POST(request) {
  try {
    const body = await request.json()
    const { event_id, name, description, price, quantity_available } = body
    
    if (!event_id || !name || !price || !quantity_available) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    const [result] = await pool.execute(`
      INSERT INTO ticket_types (event_id, name, description, price, quantity_available)
      VALUES (?, ?, ?, ?, ?)
    `, [event_id, name, description, price, quantity_available])
    
    return NextResponse.json({ 
      success: true, 
      data: { id: result.insertId },
      message: 'Ticket type created successfully'
    })
  } catch (error) {
    console.error('Error creating ticket type:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
