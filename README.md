# Stripe Press - E-Commerce Payment Integration

A simple e-commerce application for purchasing books, integrated with Stripe Payment Element for secure payment processing.

## How to Build, Configure, and Run

### Prerequisites
- Node.js (v14 or higher)
- npm
- A Stripe account with test API keys

### Installation

1. Clone the repository:
```bash
git clone https://github.com/sunil-stripe-sa-takehome
```

2. Change to project directory:
```bash
cd sunil-stripe-sa-takehome
```

3. Install dependencies:
```bash
npm install
```

4. Configure environment variables:
   - Rename `sample.env` to `.env` (or create a new `.env` file)
   - Add your Stripe API keys:
```
STRIPE_SECRET_KEY=sk_test_your_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
```

5. Run the application:
```bash
npm start
```

6. Open http://localhost:3000 in your browser

### Testing Payments
Use Stripe test card numbers:
- **Card number:** `4242 4242 4242 4242`
- **Expiry:** Any future date (e.g., 12/34)
- **CVC:** Any 3 digits (e.g., 123)

---

## How the Solution Works

### Stripe APIs Used

- **PaymentIntents** - I used `stripe.paymentIntents.create` to create a payment on the server, and `stripe.paymentIntents.retrieve` to grab the payment details for the success page.

- **Stripe.js + Payment Element** - This handles all the card input stuff on the frontend. It gives you a nice pre-built form that deals with validation, error messages, etc. Much easier than building it from scratch.

### Architecture

![Architecture](docs/architecture.png)

### Payment Flow

1. Customer picks a book and clicks "Purchase"
2. Checkout page calls the server to create a PaymentIntent
3. Server returns `client_secret`, frontend uses it to show the payment form
4. Customer pays, gets redirected to success page

---

## Approach

Started by reading through the Stripe docs, mainly the [Payment Element guide](https://docs.stripe.com/payments/payment-element) and [Quickstart](https://docs.stripe.com/payments/quickstart). Then built out the server endpoint for creating PaymentIntents, wired up the frontend with Stripe.js, and tested with test cards.

### Challenges

- Figuring out the `client_secret` flow between server and frontend
- Making sure amounts are calculated server-side as recommended in the Stripe docs (don't trust the client!)
- Getting the redirect to work properly after payment
- Handling payment status properly on the success page - needed to check the PaymentIntent status to show success/failure messages for different payment methods

---

## Future Improvements

If I had more time, I'd add:

- **Webhooks** - for reliable order fulfillment instead of relying on redirects
- **Shopping cart** - let users buy multiple books at once
- **Database** - replace the hardcoded product data
- **Saved payment methods** - using Stripe Customer API
- **More payment options** - Apple Pay, Google Pay, etc.
