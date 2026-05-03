# Inventory Management System

A full-stack inventory management web application built with Node.js, Express, MongoDB, HTML, CSS, and JavaScript.

## Features

- ✅ **Dashboard** - View key metrics (total products, inventory value, low stock items)
- ✅ **Product Management** - Add, edit, delete, and view products
- ✅ **Search & Filter** - Search by name and filter by category
- ✅ **Low Stock Alerts** - Visual indicators for low stock items
- ✅ **Responsive Design** - Works on desktop and mobile devices
- ✅ **Real-time Updates** - Automatic dashboard updates after operations

## Tech Stack

**Frontend:**
- HTML5
- CSS3
- Vanilla JavaScript

**Backend:**
- Node.js
- Express.js
- MongoDB
- Mongoose ODM

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB (local or Atlas)

## Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Configure MongoDB:**
   - If using local MongoDB, make sure it's running on `mongodb://localhost:27017`
   - Or update the connection string in `server.js`

3. **Install nodemon (optional, for development):**
```bash
npm install --save-dev nodemon
```

## Running the Application

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The application will start on `http://localhost:5000`

## Project Structure

```
inventory-system/
├── server.js                 # Express server and API routes
├── package.json             # Project dependencies
├── public/
│   ├── index.html          # Main HTML file
│   ├── styles.css          # Styling
│   └── app.js              # Frontend JavaScript
├── node_modules/           # Dependencies
└── README.md               # This file
```

## API Endpoints

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Stats
- `GET /api/stats` - Get dashboard statistics

## Database Schema

### Product Model
```
{
  _id: ObjectId,
  name: String (required),
  category: String (required),
  price: Number (required),
  quantity: Number (required, default: 0),
  description: String,
  createdAt: Date (default: current date)
}
```

## Usage

1. **Open the application** in your browser: `http://localhost:5000`

2. **Dashboard Tab:**
   - View total number of products
   - See total inventory value
   - Check low stock items count

3. **Inventory Tab:**
   - View all products in a table
   - Add new products with the "+ Add Product" button
   - Edit products by clicking the "Edit" button
   - Delete products by clicking the "Delete" button
   - Search products by name
   - Filter products by category

## Features Explained

### Add Product
- Click "+ Add Product" button
- Fill in product details
- Click "Save"

### Edit Product
- Click "Edit" button on any product row
- Update the details
- Click "Save"

### Delete Product
- Click "Delete" button on any product row
- Confirm the deletion

### Search
- Type in the search box to filter by product name

### Filter by Category
- Select a category from the dropdown to view products in that category

## Low Stock Alert
- Products with quantity < 10 are highlighted with a yellow background
- Check the dashboard for low stock item count

## Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running
- Check connection string in `server.js`

**Port Already in Use:**
- Change PORT in `server.js` or set environment variable
- `set PORT=5001` (Windows)
- `PORT=5001 npm start` (Mac/Linux)

**CORS Error:**
- CORS is already enabled in the application
- If issues persist, check browser console for details

## Future Enhancements

- User authentication
- Admin dashboard
- Export to CSV
- Barcode scanning
- Low stock email notifications
- Order management
- Multi-warehouse support
- Analytics and reporting

## License

This project is open source and available under the ISC License.

---

**Happy Inventory Management! 📦**
