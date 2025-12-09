import { NextResponse } from 'next/server'
import pool from '@/lib/database.js'

// GET - Get all transactions
export async function GET(request) {
  try {
    const [rows] = await pool.execute(`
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
    `)
    
    return NextResponse.json({ 
      success: true, 
      data: rows 
    })
  } catch (error) {
    console.error('Error fetching transactions:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

// POST - Create new transaction
export async function POST(request) {
  try {
    const body = await request.json()
    const { 
      user_id, 
      participant_id, 
      event_id, 
      ticket_type_id, 
      quantity, 
      total_amount, 
      payment_method, 
      billing_info,
      notes
    } = body
    
    // Validate required fields
    if (!event_id || !ticket_type_id || !quantity || !total_amount || !payment_method) {
      return NextResponse.json(
        { success: false, error: 'Required fields are missing' },
        { status: 400 }
      )
    }
    
    // Generate unique transaction ID and order number
    const transactionId = `TXN${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`
    const orderNumber = `ORD${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`
    
    // Insert transaction
    const [result] = await pool.execute(`
      INSERT INTO transactions (
        user_id, participant_id, event_id, ticket_type_id, quantity, 
        total_amount, payment_method, transaction_id, order_number, 
        billing_info, notes
      ) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      user_id || null, 
      participant_id || null, 
      event_id, 
      ticket_type_id, 
      quantity,
      total_amount, 
      payment_method, 
      transactionId, 
      orderNumber,
      billing_info ? JSON.stringify(billing_info) : null, 
      notes || null
    ])
    
    // Update ticket type quantity sold
    await pool.execute(`
      UPDATE ticket_types 
      SET quantity_sold = quantity_sold + ? 
      WHERE id = ?
    `, [quantity, ticket_type_id])
    
    // Update event current registrations
    await pool.execute(`
      UPDATE events 
      SET current_registrations = current_registrations + ? 
      WHERE id = ?
    `, [quantity, event_id])
    
    return NextResponse.json({ 
      success: true, 
      message: 'Transaction created successfully',
      transactionId: result.insertId,
      transactionId: transactionId,
      orderNumber: orderNumber
    })
  } catch (error) {
    console.error('Error creating transaction:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
