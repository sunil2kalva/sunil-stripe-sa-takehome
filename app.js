const express = require('express');
const path = require('path');
const exphbs = require('express-handlebars');
require('dotenv').config();

// Initialize Stripe with secret key from environment variables
//
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

var app = express();

// view engine setup (Handlebars)
app.engine('hbs', exphbs({
  defaultLayout: 'main',
  extname: '.hbs'
}));
app.set('view engine', 'hbs');
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }))
app.use(express.json({}));

/**
 * Home route
 */
app.get('/', function(req, res) {
  res.render('index');
});

/**
 * Checkout route
 */
app.get('/checkout', function(req, res) {
  // Just hardcoding amounts here to avoid using a database
  const item = req.query.item;
  let title, amount, error;

  switch (item) {
    case '1':
      title = "The Art of Doing Science and Engineering"
      amount = 2300      
      break;
    case '2':
      title = "The Making of Prince of Persia: Journals 1985-1993"
      amount = 2500
      break;     
    case '3':
      title = "Working in Public: The Making and Maintenance of Open Source"
      amount = 2800  
      break;     
    default:
      // Included in layout view, feel free to assign error
      error = "No item selected"      
      break;
  }

  // Pass publishable key and item ID to frontend for Stripe.js initialization
  //
  res.render('checkout', {
    title: title,
    amount: amount,
    error: error,
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
    item: item
  });
});

// API endpoint to create a PaymentIntent for processing payments
//
app.post('/create-payment-intent', async function(req, res) {
  const { item } = req.body;

  // Calculate amount on server to prevent client-side manipulation
  let amount;
  switch (item) {
    case '1':
      amount = 2300;
      break;
    case '2':
      amount = 2500;
      break;
    case '3':
      amount = 2800;
      break;
    default:
      return res.status(400).json({ error: 'Invalid item' });
  }

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount,
      currency: 'usd',
      payment_method_types: ['card', 'cashapp', 'amazon_pay'],
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * Success route
 */
// Updated success route to retrieve and display PaymentIntent details
//
app.get('/success', async function(req, res) {
  const paymentIntentId = req.query.payment_intent;

  if (!paymentIntentId) {
    return res.render('success', {
      error: 'No payment information found'
    });
  }

  try {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    // Check payment status to handle success/failure appropriately
    let statusMessage;
    let isSuccess = false;
    let isProcessing = false;

    switch (paymentIntent.status) {
      case 'succeeded':
        statusMessage = 'Payment succeeded';
        isSuccess = true;
        break;
      case 'processing':
        statusMessage = 'Your payment is processing.';
        isProcessing = true;
        break;
      case 'requires_payment_method':
        statusMessage = 'Your payment was not successful, please try again.';
        break;
      default:
        statusMessage = 'Something went wrong, please try again.';
        break;
    }

    res.render('success', {
      paymentIntentId: paymentIntent.id,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency.toUpperCase(),
      status: paymentIntent.status,
      statusMessage: statusMessage,
      isSuccess: isSuccess,
      isProcessing: isProcessing
    });
  } catch (error) {
    res.render('success', {
      error: 'Could not retrieve payment details'
    });
  }
});

/**
 * Start server
 */
app.listen(3000, () => {
  console.log('Getting served on port 3000');
});
