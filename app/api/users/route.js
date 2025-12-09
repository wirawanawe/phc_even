import { NextResponse } from 'next/server'
import pool from '@/lib/database.js'
import bcrypt from 'bcryptjs'

// GET - Get all users
export async function GET(request) {
  try {
    const [rows] = await pool.execute(`
      SELECT id, email, role, is_active, created_at, updated_at 
      FROM users 
      ORDER BY created_at DESC
    `)
    
    return NextResponse.json({ 
      success: true, 
      data: rows 
    })
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

// POST - Create new user
export async function POST(request) {
  try {
    const body = await request.json()
    const { email, password, name, phone, role = 'user' } = body
    
    // Validate required fields
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      )
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)
    
    // Insert user
    const [result] = await pool.execute(`
      INSERT INTO users (email, password, role, name, phone) 
      VALUES (?, ?, ?, ?, ?)
    `, [email, hashedPassword, role, name || null, phone || null])
    
    const userId = result.insertId

    // If name is provided, create participant record
    if (name) {
      const firstName = name.split(' ')[0] || name
      const lastName = name.split(' ').slice(1).join(' ') || ''
      
      await pool.execute(`
        INSERT INTO participants (
          user_id, first_name, last_name, phone, address, city, postal_code,
          date_of_birth, gender, emergency_contact, emergency_phone,
          dietary_restrictions, special_needs
        ) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        userId, firstName, lastName, phone || '', '', '', '',
        null, '', '', '', '', ''
      ])
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'User created successfully',
      userId: userId
    })
  } catch (error) {
    console.error('Error creating user:', error)
    
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { success: false, error: 'Email already exists' },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
