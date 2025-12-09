import { NextResponse } from 'next/server'
import pool from '@/lib/database.js'

// GET - Get all media or filter by type/section
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const mediaType = searchParams.get('type')
    const pageSection = searchParams.get('section')
    const isActive = searchParams.get('active')
    
    let query = `
      SELECT m.*, u.email as uploaded_by_email 
      FROM media m 
      LEFT JOIN users u ON m.uploaded_by = u.id 
      WHERE 1=1
    `
    const params = []
    
    if (mediaType) {
      query += ' AND m.media_type = ?'
      params.push(mediaType)
    }
    
    if (pageSection) {
      query += ' AND m.page_section = ?'
      params.push(pageSection)
    }
    
    if (isActive !== null) {
      query += ' AND m.is_active = ?'
      params.push(isActive === 'true')
    }
    
    query += ' ORDER BY m.sort_order ASC, m.created_at DESC'
    
    const [rows] = await pool.execute(query, params)
    
    return NextResponse.json({ 
      success: true, 
      data: rows 
    })
  } catch (error) {
    console.error('Error fetching media:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

// POST - Create new media entry
export async function POST(request) {
  try {
    const body = await request.json()
    const { 
      file_name, 
      original_name, 
      file_path, 
      file_size, 
      mime_type, 
      media_type, 
      alt_text, 
      title, 
      description, 
      page_section, 
      sort_order = 0, 
      uploaded_by 
    } = body
    
    // Validate required fields
    if (!file_name || !original_name || !file_path || !media_type) {
      return NextResponse.json(
        { success: false, error: 'Required fields are missing' },
        { status: 400 }
      )
    }
    
    // Insert media
    const [result] = await pool.execute(`
      INSERT INTO media (
        file_name, original_name, file_path, file_size, mime_type,
        media_type, alt_text, title, description, page_section,
        sort_order, uploaded_by
      ) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      file_name, original_name, file_path, file_size, mime_type,
      media_type, alt_text, title, description, page_section,
      sort_order, uploaded_by
    ])
    
    return NextResponse.json({ 
      success: true, 
      message: 'Media created successfully',
      mediaId: result.insertId
    })
  } catch (error) {
    console.error('Error creating media:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
