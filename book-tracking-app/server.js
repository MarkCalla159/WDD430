var express = require('express');
var path = require('path');
var http = require('http');
var bodyParser = require('body-parser');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var mongoose = require('mongoose');
require('dotenv').config();
var index = require('./server/routes/app');
const bookRoutes = require('./server/routes/books');
const messageRoutes = require('./server/routes/messages');
const authorRoutes = require('./server/routes/authors');

// =======================
// CREATE EXPRESS APP
// =======================
var app = express();

// =======================
// MIDDLEWARE
// =======================
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(logger('dev'));

// =======================
// CORS SUPPORT
// =======================
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.CLIENT_ORIGIN || '*');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, Authorization'
  );
  res.setHeader(
    'Access-Control-Allow-Methods',
    'GET, POST, PUT, PATCH, DELETE, OPTIONS'
  );
  next();
});

// =======================
// STATIC ANGULAR FILES
// =======================
app.use(express.static(path.join(__dirname, 'dist/book-tracking-app/browser')));

// =======================
// ROUTES
// =======================
app.use('/', index);
app.use('/api/books', bookRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/authors', authorRoutes);

app.use((error, req, res, next) => {
  console.error(error);
  res.status(error.status || 500).json({
    message: error.status ? error.message : 'Internal server error.'
  });
});

// =======================
// MONGODB CONNECTION
// =======================
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/book-tracker';

// =======================
// FALLBACK ROUTE (SPA)
// =======================
app.get('*', (req, res) => {
  res.sendFile(
    path.join(__dirname, 'dist/book-tracking-app/browser/index.html')
  );
});

// =======================
// SERVER SETUP
// =======================
const port = process.env.PORT || '3000';
app.set('port', port);

const server = http.createServer(app);

mongoose.connect(mongoUri)
  .then(() => {
    console.log('Connected to database!');
    server.listen(port, () => console.log('API running on port ' + port));
  })
  .catch(err => {
    console.error('Connection failed:', err);
    process.exit(1);
  });
