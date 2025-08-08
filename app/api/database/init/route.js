import { NextResponse } from 'next/server'
import initializeDatabase from '@/lib/init-db.js'

export async function POST(request) {
  try {
    console.log('🚀 Initializing database via API...')
    
    await initializeDatabase()
    
    return NextResponse.json({ 
      success: true, 
      message: 'Database initialized successfully with sample data'
    })
  } catch (error) {
    console.error('❌ Database initialization failed:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
