import { NextResponse } from 'next/server'
import pool from '@/lib/database.js'

// GET - Get all settings or specific setting
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const key = searchParams.get('key')
    
    if (key) {
      // Get specific setting
      const [rows] = await pool.execute(`
        SELECT * FROM settings WHERE setting_key = ?
      `, [key])
      
      if (rows.length === 0) {
        return NextResponse.json(
          { success: false, error: 'Setting not found' },
          { status: 404 }
        )
      }
      
      const setting = rows[0]
      
      // Parse JSON values
      if (setting.setting_type === 'json' && setting.setting_value) {
        try {
          setting.setting_value = JSON.parse(setting.setting_value)
        } catch (e) {
          // Keep as string if parsing fails
        }
      }
      
      return NextResponse.json({ 
        success: true, 
        data: setting 
      })
    } else {
      // Get all settings
      const [rows] = await pool.execute(`
        SELECT * FROM settings ORDER BY setting_key
      `)
      
      // Parse JSON values
      const settings = rows.map(setting => {
        if (setting.setting_type === 'json' && setting.setting_value) {
          try {
            setting.setting_value = JSON.parse(setting.setting_value)
          } catch (e) {
            // Keep as string if parsing fails
          }
        }
        return setting
      })
      
      return NextResponse.json({ 
        success: true, 
        data: settings 
      })
    }
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

// POST - Create or update setting
export async function POST(request) {
  try {
    const body = await request.json()
    const { 
      setting_key, 
      setting_value, 
      setting_type = 'text', 
      description, 
      is_public = false 
    } = body
    
    // Validate required fields
    if (!setting_key || setting_value === undefined) {
      return NextResponse.json(
        { success: false, error: 'Setting key and value are required' },
        { status: 400 }
      )
    }
    
    // Convert value to string if it's JSON
    let valueToStore = setting_value
    if (setting_type === 'json' && typeof setting_value === 'object') {
      valueToStore = JSON.stringify(setting_value)
    }
    
    // Insert or update setting
    const [result] = await pool.execute(`
      INSERT INTO settings (setting_key, setting_value, setting_type, description, is_public) 
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        setting_value = VALUES(setting_value),
        setting_type = VALUES(setting_type),
        description = VALUES(description),
        is_public = VALUES(is_public),
        updated_at = CURRENT_TIMESTAMP
    `, [setting_key, valueToStore, setting_type, description, is_public])
    
    return NextResponse.json({ 
      success: true, 
      message: 'Setting saved successfully'
    })
  } catch (error) {
    console.error('Error saving setting:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
