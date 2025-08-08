#!/bin/bash

echo "🚀 Setting up EventFlow Database..."

# Check if MySQL is installed
if ! command -v mysql &> /dev/null; then
    echo "❌ MySQL is not installed. Please install MySQL first."
    exit 1
fi

# Create .env.local file if it doesn't exist
if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local file..."
    cat > .env.local << EOF
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=eventflow_db
DB_PORT=3306

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3005
NEXTAUTH_SECRET=your-secret-key-here

# Social Login Providers (Optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

FACEBOOK_CLIENT_ID=your-facebook-client-id
FACEBOOK_CLIENT_SECRET=your-facebook-client-secret

GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
EOF
    echo "✅ .env.local file created"
else
    echo "✅ .env.local file already exists"
fi

# Ask for database password
echo "🔐 Please enter your MySQL root password (leave empty if no password):"
read -s DB_PASSWORD

# Update .env.local with password
if [ ! -z "$DB_PASSWORD" ]; then
    sed -i "s/DB_PASSWORD=/DB_PASSWORD=$DB_PASSWORD/" .env.local
    echo "✅ Database password updated in .env.local"
fi

# Create database and tables
echo "🗄️  Creating database and tables..."
mysql -u root ${DB_PASSWORD:+-p$DB_PASSWORD} < lib/schema.sql

if [ $? -eq 0 ]; then
    echo "✅ Database setup completed successfully!"
    echo ""
    echo "📋 Next steps:"
    echo "1. Start the development server: npm run dev"
    echo "2. Open http://localhost:3005 in your browser"
    echo "3. Register a new account or use the demo credentials"
    echo ""
    echo "🔑 Demo credentials:"
    echo "- Admin: admin@eventflow.com (any password)"
    echo "- User: any email (any password)"
else
    echo "❌ Database setup failed. Please check your MySQL configuration."
    exit 1
fi
