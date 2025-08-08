import { NextResponse } from 'next/server'
import pool from '@/lib/database.js'

// GET - Get all participants
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('user_id')
    
    let query = `
      SELECT p.*, u.email, u.role 
      FROM participants p 
      LEFT JOIN users u ON p.user_id = u.id 
    `
    
    let params = []
    
    if (userId) {
      query += ` WHERE p.user_id = ?`
      params.push(userId)
    }
    
    query += ` ORDER BY p.created_at DESC`
    
    const [rows] = await pool.execute(query, params)
    
    return NextResponse.json({ 
      success: true, 
      data: rows 
    })
  } catch (error) {
    console.error('Error fetching participants:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

// POST - Create new participant
export async function POST(request) {
  try {
    const body = await request.json()
    const { 
      user_id, 
      first_name, 
      last_name, 
      phone, 
      address, 
      city, 
      postal_code,
      date_of_birth,
      gender,
      emergency_contact,
      emergency_phone,
      dietary_restrictions,
      special_needs
    } = body
    
    // Validate required fields
    if (!first_name || !last_name) {
      return NextResponse.json(
        { success: false, error: 'First name and last name are required' },
        { status: 400 }
      )
    }
    
    // Insert participant
    const [result] = await pool.execute(`
      INSERT INTO participants (
        user_id, first_name, last_name, phone, address, city, postal_code,
        date_of_birth, gender, emergency_contact, emergency_phone,
        dietary_restrictions, special_needs
      ) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      user_id, first_name, last_name, phone, address, city, postal_code,
      date_of_birth, gender, emergency_contact, emergency_phone,
      dietary_restrictions, special_needs
    ])
    
    return NextResponse.json({ 
      success: true, 
      message: 'Participant created successfully',
      participantId: result.insertId
    })
  } catch (error) {
    console.error('Error creating participant:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
