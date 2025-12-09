import { NextResponse } from 'next/server'
import pool from '@/lib/database.js'

// GET - Get single event by ID
export async function GET(request, { params }) {
  try {
    const { id } = params

    const [rows] = await pool.execute(`
      SELECT e.*, 
             u.email as created_by_email,
             COUNT(DISTINCT t.id) as transaction_count,
             SUM(COALESCE(t.total_amount, 0)) as total_revenue
      FROM events e
      LEFT JOIN users u ON e.created_by = u.id
      LEFT JOIN transactions t ON e.id = t.event_id AND t.payment_status = 'paid'
      WHERE e.id = ?
      GROUP BY e.id
    `, [id])

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Event not found' },
        { status: 404 }
      )
    }

    // Get ticket types for this event
    const [ticketTypes] = await pool.execute(
      'SELECT * FROM ticket_types WHERE event_id = ? ORDER BY price ASC',
      [id]
    )

    return NextResponse.json({ 
      success: true, 
      data: {
        ...rows[0],
        ticket_types: ticketTypes
      }
    })
  } catch (error) {
    console.error('Error fetching event:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

// PUT - Update event
export async function PUT(request, { params }) {
  try {
    const { id } = params
    const body = await request.json()
    const { 
      title, 
      description, 
      start_date, 
      end_date, 
      venue, 
      address,
      capacity,
      status
    } = body

    // Validate required fields
    if (!title || !start_date || !end_date) {
      return NextResponse.json(
        { success: false, error: 'Title, start date, and end date are required' },
        { status: 400 }
      )
    }

    // Update event
    await pool.execute(`
      UPDATE events 
      SET title = ?, description = ?, start_date = ?, end_date = ?,
          venue = ?, address = ?, capacity = ?, status = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      title, description || null, start_date, end_date,
      venue || null, address || null, capacity || null, status || 'draft', id
    ])

    // Fetch the updated event
    const [updatedEvent] = await pool.execute(
      'SELECT * FROM events WHERE id = ?',
      [id]
    )

    return NextResponse.json({ 
      success: true, 
      message: 'Event updated successfully',
      data: updatedEvent[0]
    })
  } catch (error) {
    console.error('Error updating event:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

// DELETE - Delete event
export async function DELETE(request, { params }) {
  try {
    const { id } = params

    // Check if event exists
    const [event] = await pool.execute(
      'SELECT id FROM events WHERE id = ?',
      [id]
    )

    if (event.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Event not found' },
        { status: 404 }
      )
    }

    // Delete event (CASCADE will handle related records)
    await pool.execute('DELETE FROM events WHERE id = ?', [id])

    return NextResponse.json({ 
      success: true, 
      message: 'Event deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting event:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

