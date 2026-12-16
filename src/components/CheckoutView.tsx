import React, { useState } from 'react';
import { formatINR } from '../data/dresses';
import { BagItem, OrderRecord, PaymentMethod, ShippingMethod } from '../types/store';
import { SafeImage } from './SafeImage';

interface CheckoutViewProps {
  items: BagItem[];
  onBackToStorefront: () => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onClearBagAfterOrder: () => void;
  onPlaceOrder?: (order: OrderRecord) => void;
}

const INDIAN_STATES = [
  'Maharashtra',
  'Delhi',
  'Karnataka',
  'Tamil Nadu',
  'Telangana',
  'Gujarat',
  'West Bengal',
  'Rajasthan',
  'Uttar Pradesh',
  'Kerala',
];

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  items,
  onBackToStorefront,
  onUpdateQty,
  onClearBagAfterOrder,
  onPlaceOrder,
}) => {
  const [email, setEmail] = useState('ananya.sharma@studio.in');
  const [phone, setPhone] = useState('+91 98204 51234');
  const [firstName, setFirstName] = useState('Ananya');
  const [lastName, setLastName] = useState('Sharma');
  const [street, setStreet] = useState('Flat 402, Sea Breeze Apartments, Pali Hill, Bandra West');
  const [city, setCity] = useState('Mumbai');
  const [stateName, setStateName] = useState('Maharashtra');
  const [pincode, setPincode] = useState('400050');
  const [shipping, setShipping] = useState<ShippingMethod>('express');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [expiration, setExpiration] = useState('09 / 28');
  const [securityCode, setSecurityCode] = useState('482');
  const [upiId, setUpiId] = useState('ananya@okhdfcbank');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    email: string;
    total: number;
    savings: number;
    paymentLabel: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const mrpTotal = items.reduce((sum, item) => sum + item.mrp * item.qty, 0);
  const discount = Math.max(0, mrpTotal - subtotal);
  const shippingCost = shipping === 'rush' && items.length > 0 ? 299 : 0;
  const total = subtotal + shippingCost;
  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      setErrorMsg('Your cart is empty. Add a dress before placing an order.');
      return;
    }
    if (
      !email.trim() ||
      !phone.trim() ||
      !firstName.trim() ||
      !lastName.trim() ||
      !street.trim() ||
      !city.trim() ||
      !/^\d{6}$/.test(pincode.trim())
    ) {
      setErrorMsg('Please complete all delivery fields and enter a valid 6-digit PIN code.');
      return;
    }
    setErrorMsg(null);
    const randomNum = Math.floor(2050 + Math.random() * 7900);
    const orderNumber = `IN-${randomNum}`;
    const paymentLabel =
      paymentMethod === 'upi'
        ? 'UPI'
        : paymentMethod === 'card'
        ? 'Card'
        : 'Cash on Delivery';

    const newRecord: OrderRecord = {
      id: orderNumber,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      customerName: `${firstName.trim()} ${lastName.trim()}`,
      email: email.trim(),
      phone: phone.trim(),
      city: city.trim(),
      state: stateName,
      pincode: pincode.trim(),
      paymentLabel,
      shippingLabel:
        shipping === 'rush' ? 'Next-Day Air Courier' : 'Pan-India Standard Express',
      total,
      status: 'Placed',
      items: items.map((item) => ({
        name: item.name,
        shadeName: item.shadeName,
        size: item.size,
        qty: item.qty,
        price: item.price,
      })),
    };

    onPlaceOrder?.(newRecord);

    setConfirmedOrder({
      orderNumber,
      email: email.trim(),
      total,
      savings: discount,
      paymentLabel,
    });
    onClearBagAfterOrder();
  };

  return (
    <div className="min-h-screen flex flex-col bg-fk-canvas">
      <header className="bg-fk-blue text-white shadow-sm">
        <div className="max-w-[1200px] mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToStorefront}
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-white hover:text-fk-yellow whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Store</span>
          </button>

          <button
            type="button"
            onClick={onBackToStorefront}
            className="font-display text-[21px] font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Maren &amp; Co.
          </button>

          <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-white/95 whitespace-nowrap shrink-0">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              lock
            </span>
            <span>100% Secure</span>
          </div>
        </div>
      </header>

      <main className="flex-1 py-4">
        <form
          onSubmit={handleSubmitOrder}
          className="max-w-[1200px] mx-auto px-3 lg:px-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
        >
          {/* Left Multi-Step Checkout Accordions */}
          <div className="lg:col-span-8 flex flex-col gap-3">
            {/* Step 1: Indian Delivery Address */}
            <section className="bg-white border border-fk-border-soft rounded-[2px] shadow-2xs overflow-hidden">
              <div className="bg-fk-blue text-white px-5 py-3 flex items-center gap-3">
                <span className="w-5 h-5 rounded-[2px] bg-white text-fk-blue text-[12px] font-bold flex items-center justify-center">
                  1
                </span>
                <h2 className="text-[15px] font-bold uppercase tracking-wide">
                  Delivery Address &amp; Contact
                </h2>
              </div>

              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-fk-ink-muted">
                    Email address
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-[2px] border border-fk-border px-3.5 py-2.5 text-[14px] text-fk-ink focus:border-fk-blue focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-fk-ink-muted">
                    10-digit Mobile Number
                  </span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="rounded-[2px] border border-fk-border px-3.5 py-2.5 text-[14px] text-fk-ink tabular-nums focus:border-fk-blue focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-fk-ink-muted">
                    First name
                  </span>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="rounded-[2px] border border-fk-border px-3.5 py-2.5 text-[14px] text-fk-ink focus:border-fk-blue focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-fk-ink-muted">
                    Last name
                  </span>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="rounded-[2px] border border-fk-border px-3.5 py-2.5 text-[14px] text-fk-ink focus:border-fk-blue focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-[12px] font-semibold text-fk-ink-muted">
                    Address (House No., Building, Street, Area)
                  </span>
                  <input
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="rounded-[2px] border border-fk-border px-3.5 py-2.5 text-[14px] text-fk-ink focus:border-fk-blue focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-fk-ink-muted">
                    City / District
                  </span>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="rounded-[2px] border border-fk-border px-3.5 py-2.5 text-[14px] text-fk-ink focus:border-fk-blue focus:outline-none"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-fk-ink-muted">
                      State
                    </span>
                    <select
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="rounded-[2px] border border-fk-border px-3 py-2.5 text-[14px] text-fk-ink bg-white focus:border-fk-blue focus:outline-none"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-fk-ink-muted">
                      PIN Code
                    </span>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="rounded-[2px] border border-fk-border px-3.5 py-2.5 text-[14px] text-fk-ink tabular-nums focus:border-fk-blue focus:outline-none"
                    />
                  </label>
                </div>
              </div>
            </section>

            {/* Step 2: Order Summary & Delivery Speed */}
            <section className="bg-white border border-fk-border-soft rounded-[2px] shadow-2xs overflow-hidden">
              <div className="bg-fk-blue text-white px-5 py-3 flex items-center gap-3">
                <span className="w-5 h-5 rounded-[2px] bg-white text-fk-blue text-[12px] font-bold flex items-center justify-center">
                  2
                </span>
                <h2 className="text-[15px] font-bold uppercase tracking-wide">
                  Order Summary &amp; Delivery ({totalCount})
                </h2>
              </div>

              <div className="p-5 flex flex-col gap-4">
                {items.length === 0 && !confirmedOrder ? (
                  <div className="py-6 text-center flex flex-col items-center gap-2">
                    <p className="text-[14px] text-fk-ink-muted">
                      Your cart is currently empty.
                    </p>
                    <button
                      type="button"
                      onClick={onBackToStorefront}
                      className="text-[13px] font-semibold text-fk-blue hover:underline cursor-pointer"
                    >
                      Browse the Dress Collection
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex gap-4 pb-3 border-b border-fk-border-soft"
                      >
                        {item.type === 'swatch-kit' ? (
                          <div className="w-20 h-24 rounded-[2px] shrink-0 bg-pastel-sage flex items-center justify-center border border-fk-border">
                            <div className="grid grid-cols-2 gap-1">
                              <span className="w-3 h-3 rounded-full bg-[#C8D5CD]" />
                              <span className="w-3 h-3 rounded-full bg-[#EBD5CE]" />
                              <span className="w-3 h-3 rounded-full bg-[#D9CEE3]" />
                              <span className="w-3 h-3 rounded-full bg-[#232938]" />
                            </div>
                          </div>
                        ) : (
                          <div
                            className={`w-20 h-24 rounded-[2px] shrink-0 overflow-hidden ${
                              item.backdrop || 'bg-pastel-blush'
                            }`}
                          >
                            <SafeImage
                              src={item.img}
                              alt={item.name}
                              backdropClass={item.backdrop}
                              className="w-full h-full object-cover object-top"
                            />
                          </div>
                        )}

                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-[15px] font-semibold text-fk-ink">
                                {item.name}
                              </span>
                              <span className="text-[16px] font-bold text-fk-ink tabular-nums shrink-0">
                                {item.price === 0
                                  ? 'Free'
                                  : formatINR(item.price * item.qty)}
                              </span>
                            </div>
                            <span className="text-[13px] text-fk-ink-muted block">
                              {item.shadeName}
                              {item.size ? ` · Size ${item.size}` : ''}
                              {item.proportion
                                ? ` · ${item.proportion.split(' ')[0]}`
                                : ''}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 pt-2">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, -1)}
                              aria-label="Decrease quantity"
                              className="w-6 h-6 rounded-full border border-fk-border flex items-center justify-center text-[13px] font-bold hover:bg-fk-canvas cursor-pointer"
                            >
                              −
                            </button>
                            <span className="text-[13px] font-semibold tabular-nums px-2">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, 1)}
                              aria-label="Increase quantity"
                              className="w-6 h-6 rounded-full border border-fk-border flex items-center justify-center text-[13px] font-bold hover:bg-fk-canvas cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Shipping Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <label
                    className={`flex items-start gap-2.5 rounded-[2px] border p-3.5 cursor-pointer ${
                      shipping === 'express'
                        ? 'border-fk-blue bg-fk-blue/5'
                        : 'border-fk-border bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="shipping"
                      checked={shipping === 'express'}
                      onChange={() => setShipping('express')}
                      className="mt-1 accent-fk-blue"
                    />
                    <div className="flex flex-col">
                      <span className="text-[14px] font-semibold text-fk-ink">
                        Pan-India Standard Express
                      </span>
                      <span className="text-[12px] text-fk-green font-semibold">
                        2–4 business days · FREE
                      </span>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-2.5 rounded-[2px] border p-3.5 cursor-pointer ${
                      shipping === 'rush'
                        ? 'border-fk-blue bg-fk-blue/5'
                        : 'border-fk-border bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="shipping"
                      checked={shipping === 'rush'}
                      onChange={() => setShipping('rush')}
                      className="mt-1 accent-fk-blue"
                    />
                    <div className="flex flex-col">
                      <span className="text-[14px] font-semibold text-fk-ink">
                        Next-Day Air Courier
                      </span>
                      <span className="text-[12px] text-fk-ink-muted">
                        Metro cities next day · ₹299
                      </span>
                    </div>
                  </label>
                </div>
              </div>
            </section>

            {/* Step 3: Indian Payment Options (UPI first, Card, COD) */}
            <section className="bg-white border border-fk-border-soft rounded-[2px] shadow-2xs overflow-hidden">
              <div className="bg-fk-blue text-white px-5 py-3 flex items-center gap-3">
                <span className="w-5 h-5 rounded-[2px] bg-white text-fk-blue text-[12px] font-bold flex items-center justify-center">
                  3
                </span>
                <h2 className="text-[15px] font-bold uppercase tracking-wide">
                  Payment Options
                </h2>
              </div>

              <div className="p-5 flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2.5 text-[14px] font-semibold text-fk-ink cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'upi'}
                      onChange={() => setPaymentMethod('upi')}
                      className="accent-fk-blue"
                    />
                    <span>UPI (Google Pay / PhonePe / Paytm / BHIM)</span>
                  </label>
                  {paymentMethod === 'upi' && (
                    <div className="pl-6 pt-1 max-w-sm">
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="Enter UPI ID (e.g. name@okaxis)"
                        className="w-full rounded-[2px] border border-fk-border px-3.5 py-2 text-[14px] text-fk-ink focus:border-fk-blue focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 border-t border-fk-border-soft pt-3">
                  <label className="flex items-center gap-2.5 text-[14px] font-semibold text-fk-ink cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      className="accent-fk-blue"
                    />
                    <span>Credit / Debit / RuPay / ATM Card</span>
                  </label>

                  {paymentMethod === 'card' && (
                    <div className="pl-6 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <label className="flex flex-col gap-1 sm:col-span-2">
                        <span className="text-[12px] font-semibold text-fk-ink-muted">
                          Card number
                        </span>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          className="rounded-[2px] border border-fk-border px-3.5 py-2 text-[14px] text-fk-ink tabular-nums focus:border-fk-blue focus:outline-none"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[12px] font-semibold text-fk-ink-muted">
                          Valid thru (MM / YY)
                        </span>
                        <input
                          type="text"
                          value={expiration}
                          onChange={(e) => setExpiration(e.target.value)}
                          className="rounded-[2px] border border-fk-border px-3.5 py-2 text-[14px] text-fk-ink tabular-nums focus:border-fk-blue focus:outline-none"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[12px] font-semibold text-fk-ink-muted">
                          CVV
                        </span>
                        <input
                          type="text"
                          value={securityCode}
                          onChange={(e) => setSecurityCode(e.target.value)}
                          className="rounded-[2px] border border-fk-border px-3.5 py-2 text-[14px] text-fk-ink tabular-nums focus:border-fk-blue focus:outline-none"
                        />
                      </label>
                    </div>
                  )}
                </div>

                <div className="border-t border-fk-border-soft pt-3">
                  <label className="flex items-center gap-2.5 text-[14px] font-semibold text-fk-ink cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="accent-fk-blue"
                    />
                    <span>Cash on Delivery (Pay at Doorstep)</span>
                  </label>
                </div>
              </div>
            </section>
          </div>

          {/* Right Sticky PRICE DETAILS Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-4 bg-white border border-fk-border-soft rounded-[2px] shadow-2xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-fk-border-soft">
              <h2 className="text-[14px] font-bold uppercase tracking-wide text-fk-ink-muted">
                Price Details
              </h2>
            </div>

            <div className="p-5 flex flex-col gap-3.5 text-[14px]">
              <div className="flex justify-between text-fk-ink">
                <span>
                  Price ({totalCount} {totalCount === 1 ? 'item' : 'items'})
                </span>
                <span className="tabular-nums">{formatINR(mrpTotal)}</span>
              </div>

              <div className="flex justify-between text-fk-ink">
                <span>Discount</span>
                <span className="text-fk-green font-semibold tabular-nums">
                  − {formatINR(discount)}
                </span>
              </div>

              <div className="flex justify-between text-fk-ink">
                <span>Delivery Charges</span>
                <span className="tabular-nums">
                  {shippingCost === 0 ? (
                    <span className="text-fk-green font-semibold">FREE</span>
                  ) : (
                    formatINR(shippingCost)
                  )}
                </span>
              </div>

              <div className="flex justify-between pt-3 border-t border-dashed border-fk-border text-[17px] font-bold text-fk-ink">
                <span>Total Payable</span>
                <span className="tabular-nums">{formatINR(total)}</span>
              </div>

              <p className="text-[12px] text-fk-ink-muted">
                Inclusive of all GST taxes.
              </p>

              {discount > 0 && (
                <p className="text-[13px] font-semibold text-fk-green pt-1 border-t border-fk-border-soft">
                  You will save {formatINR(discount)} on this order
                </p>
              )}

              {errorMsg && (
                <p className="rounded-[2px] bg-fk-error/10 text-fk-error p-3 text-[13px] font-semibold text-center">
                  {errorMsg}
                </p>
              )}

              {!confirmedOrder ? (
                <button
                  type="submit"
                  disabled={items.length === 0}
                  className="w-full rounded-[2px] bg-fk-orange hover:bg-[#EA5912] text-white py-3.5 font-bold text-[15px] uppercase tracking-wide transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer mt-1"
                >
                  Confirm Order — {formatINR(total)}
                </button>
              ) : (
                <div className="rounded-[2px] bg-fk-green/10 border border-fk-green/30 p-4 flex flex-col gap-2 text-center">
                  <span className="text-[14px] font-bold text-fk-green">
                    Order #{confirmedOrder.orderNumber} Confirmed!
                  </span>
                  <p className="text-[13px] text-fk-ink">
                    Confirmation sent to {confirmedOrder.email}. Payment mode: {confirmedOrder.paymentLabel} · Total: {formatINR(confirmedOrder.total)}.
                  </p>
                  <button
                    type="button"
                    onClick={onBackToStorefront}
                    className="mt-1 rounded-[2px] bg-fk-blue text-white py-2 px-4 text-[13px] font-semibold hover:bg-fk-blue-dark cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              )}
            </div>
          </aside>
        </form>
      </main>
    </div>
  );
};
