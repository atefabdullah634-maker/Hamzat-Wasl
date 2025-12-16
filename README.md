# Hamzat Wasl Setup Instructions

## Prerequisites
- PHP 7.4 or higher with MySQL support
- MySQL/MariaDB server
- Web server (Apache/Nginx) or PHP built-in server
- Modern web browser (Chrome, Firefox, Edge)

## Installation Steps

### 1. Database Setup

1. Open phpMyAdmin or MySQL command line
2. Import the database schema:
   ```sql
   mysql -u root -p < backend/database/schema.sql
   ```
   Or manually execute the SQL file in phpMyAdmin

3. Update database credentials in `backend/config/database.php` if needed:
   ```php
   define('DB_HOST', 'localhost');
   define('DB_NAME', 'hamzat_wasl');
   define('DB_USER', 'root');
   define('DB_PASS', '');
   ```

### 2. Backend Configuration

1. Navigate to backend folder
2. Make sure PHP has PDO MySQL extension enabled
3. Test database connection by accessing:
   ```
   http://localhost/hamzat-wasl/backend/api/categories.php
   ```

### 3. Frontend Setup

1. Update API URL in `frontend/js/config.js`:
   ```javascript
   const API_BASE_URL = 'http://localhost/hamzat-wasl/backend/api';
   ```
   Adjust based on your server configuration

2. Open `frontend/index.html` in your browser

### 4. Start the Application

#### Option A: Using PHP Built-in Server (Recommended for Development)

```bash
# Navigate to project root
cd "E:\Hamzat Wasl"

# Start PHP server for backend
cd backend
php -S localhost:8000

# In another terminal, start server for frontend
cd ../frontend
php -S localhost:3000
```

Then open: `http://localhost:3000`

#### Option B: Using Apache/Nginx

1. Copy project to web server root (htdocs/www)
2. Access via browser: `http://localhost/hamzat-wasl/frontend/`

## File Structure

```
Hamzat Wasl/
├── backend/
│   ├── api/
│   │   ├── categories.php      # Get all categories
│   │   ├── phrases.php          # Get phrases by category
│   │   └── search.php           # Smart search with keywords
│   ├── config/
│   │   └── database.php         # Database connection
│   └── database/
│       └── schema.sql           # Database structure + seed data
├── frontend/
│   ├── css/
│   │   └── style.css            # Complete styles  
│   ├── js/
│   │   ├── config.js            # Configuration
│   │   ├── avatar.js            # Three.js avatar controller
│   │   ├── app.js               # Main application logic
│   │   └── landing.js           # Landing page scripts
│   ├── index.html               # Landing page
│   └── communication.html       # Communication hub
└── README.md
```

## Usage Guide

### For Employees:

1. Open the communication hub
2. Select a category from tabs (عام، المستندات، الماليات)
3. Click phrase buttons to play sign language animation
4. Or use search to find specific phrases by typing keywords
5. The 3D avatar will perform the sign language gesture

### For Deaf Citizens:

- Watch the 3D avatar in the top section
- Read subtitles below the avatar
- Use feedback buttons to respond (Yes/No/Didn't Understand)

## Features Implemented

✅ Modern, animated landing page with RTL support
✅ Communication hub with split layout
✅ Three.js 3D avatar system (placeholder character)
✅ Database with categories and phrases
✅ Smart search using keywords field
✅ RESTful API endpoints with CORS enabled
✅ Pre-loading strategy for performance
✅ Responsive design
✅ Settings management

## Technical Implementation Notes

- **Smart Search**: Uses keywords field for better search results (as suggested)
- **CORS Enabled**: All API endpoints include CORS headers
- **Pre-loading**: Avatar model loads once on page load
- **Caching**: Animation system designed for caching
- **Performance**: Optimized with debounced search

## Next Steps for Production

1. **3D Assets**: Replace placeholder avatar with professional Egyptian Sign Language model
2. **Animations**: Create actual sign language animations for each phrase
3. **Database**: Expand phrase dictionary
4. **Testing**: Browser compatibility testing
5. **Deployment**: Move to production server

## Troubleshooting

### Database Connection Error
- Check MySQL is running
- Verify database credentials in `config/database.php`
- Ensure database exists and schema is imported

### API Not Loading
- Check CORS headers
- Verify API_BASE_URL in config.js
- Test API endpoints directly in browser

### Avatar Not Showing
- Check browser console for Three.js errors
- Ensure modern browser with WebGL support
- Clear browser cache

## Support

For issues or questions, check:
- Browser console for JavaScript errors
- PHP error logs for backend issues
- Network tab for API request failures
