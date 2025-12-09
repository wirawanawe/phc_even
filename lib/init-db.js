import pool from './database.js'

async function initializeDatabase() {
  try {
    console.log('🗄️  Initializing EventFlow database...')

    // Insert default admin user if not exists
    const [adminResult] = await pool.execute(`
      INSERT INTO users (email, password, role) 
      VALUES ('admin@eventflow.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin')
      ON DUPLICATE KEY UPDATE id=id
    `)

    // Insert sample events
    const [eventResult] = await pool.execute(`
      INSERT INTO events (title, description, start_date, end_date, venue, address, capacity, status, created_by) 
      VALUES 
        ('Tech Conference 2024', 'Annual technology conference featuring the latest innovations', '2024-06-15 09:00:00', '2024-06-15 18:00:00', 'Jakarta Convention Center', 'Jl. Gatot Subroto, Jakarta', 1000, 'published', 1),
        ('Startup Meetup', 'Networking event for startup founders and investors', '2024-07-20 19:00:00', '2024-07-20 22:00:00', 'Co-working Space Jakarta', 'Jl. Sudirman, Jakarta', 200, 'published', 1)
      ON DUPLICATE KEY UPDATE id=id
    `)

    // Get the event IDs that were just created
    const [events] = await pool.execute(`SELECT id FROM events ORDER BY id ASC LIMIT 2`)
    const event1Id = events[0]?.id
    const event2Id = events[1]?.id

    // Insert sample ticket types
    if (event1Id && event2Id) {
      const [ticketResult] = await pool.execute(`
        INSERT INTO ticket_types (event_id, name, description, price, quantity_available) 
        VALUES 
          (?, 'Regular Ticket', 'Standard conference access', 150000, 500),
          (?, 'VIP Ticket', 'Premium access with exclusive benefits', 300000, 100),
          (?, 'Student Ticket', 'Discounted ticket for students', 75000, 200),
          (?, 'Early Bird', 'Early bird pricing for startup meetup', 100000, 100),
          (?, 'Regular', 'Standard meetup access', 150000, 100)
        ON DUPLICATE KEY UPDATE id=id
      `, [event1Id, event1Id, event1Id, event2Id, event2Id])
    }

    // Insert admin participant
    const [adminParticipantResult] = await pool.execute(`
      INSERT INTO participants (user_id, first_name, last_name, phone, address, city, postal_code) 
      VALUES (1, 'Admin', 'User', '+62 812-3456-7890', 'Jl. Sudirman No. 123', 'Jakarta', '12190')
      ON DUPLICATE KEY UPDATE id=id
    `)

    console.log('✅ Database initialized successfully!')
    console.log('📊 Sample data added:')
    console.log('   - 2 events')
    console.log('   - 5 ticket types')
    console.log('   - 1 admin user')
    console.log('')
    console.log('🔑 Demo credentials:')
    console.log('   - Admin: admin@eventflow.com (password: any)')
    console.log('   - User: any email (password: any)')

  } catch (error) {
    console.error('❌ Error initializing database:', error)
    throw error
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  initializeDatabase()
    .then(() => {
      console.log('🎉 Database setup completed!')
      process.exit(0)
    })
    .catch((error) => {
      console.error('💥 Database setup failed:', error)
      process.exit(1)
    })
}

export default initializeDatabase
