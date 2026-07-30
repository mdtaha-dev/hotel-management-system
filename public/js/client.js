/**
 * public/js/client.js
 * Purpose: Client-side JavaScript for the Hotel Booking Management System.
 *          Provides dynamic bill preview on the booking form and other UI enhancements.
 * Author: Developer
 * Date: 2026-07-29
 */

/*
 * Wait for the DOM to be fully loaded before attaching event listeners.
 * This ensures all elements are available in the DOM tree.
 */
document.addEventListener('DOMContentLoaded', function () {
  /*
   * ---------------------------------------------------------------------------
   * Booking Form: Live Bill Preview
   * ---------------------------------------------------------------------------
   * When the user selects check-in and check-out dates on the booking form,
   * dynamically calculate and display the estimated bill including taxes.
   */
  const bookingForm = document.getElementById('bookingForm');

  if (bookingForm) {
    const checkInInput = document.getElementById('checkInDate');
    const checkOutInput = document.getElementById('checkOutDate');
    const billPreview = document.getElementById('billPreview');
    const nightCountEl = document.getElementById('nightCount');
    const subtotalEl = document.getElementById('subtotal');
    const taxAmountEl = document.getElementById('taxAmount');
    const grandTotalEl = document.getElementById('grandTotal');

    // Extract the room price per night from the page context
    // The price is embedded in the form subtitle text
    const formSubtitle = document.querySelector('.form-subtitle');
    let pricePerNight = 0;

    if (formSubtitle) {
      // Parse the price from text like "Room 101 · $150 per night"
      const priceMatch = formSubtitle.textContent.match(/\$(\d+(\.\d+)?)/);
      if (priceMatch) {
        pricePerNight = parseFloat(priceMatch[1]);
      }
    }

    /**
     * updateBillPreview - Calculates and displays the live bill estimate
     * based on the selected check-in and check-out dates.
     * Hides the preview if either date is missing.
     *
     * @returns {void}
     */
    function updateBillPreview() {
      const checkInValue = checkInInput.value;
      const checkOutValue = checkOutInput.value;

      // Hide the preview if either date is not selected
      if (!checkInValue || !checkOutValue) {
        billPreview.style.display = 'none';
        return;
      }

      const checkInDate = new Date(checkInValue);
      const checkOutDate = new Date(checkOutValue);

      // Ensure check-out is after check-in
      if (checkOutDate <= checkInDate) {
        billPreview.style.display = 'none';
        return;
      }

      // Calculate the number of nights (difference in days)
      const timeDifference = checkOutDate - checkInDate;
      const numberOfNights = Math.ceil(timeDifference / (1000 * 60 * 60 * 24));

      // Calculate financial figures
      const subtotal = numberOfNights * pricePerNight;
      const taxRate = 0.10;
      const tax = Math.round(subtotal * taxRate * 100) / 100;
      const grandTotal = subtotal + tax;

      // Update the DOM elements with the calculated values
      nightCountEl.textContent = numberOfNights;
      subtotalEl.textContent = subtotal.toFixed(2);
      taxAmountEl.textContent = tax.toFixed(2);
      grandTotalEl.textContent = grandTotal.toFixed(2);

      // Show the bill preview section
      billPreview.style.display = 'block';
    }

    // Attach change event listeners to both date inputs
    checkInInput.addEventListener('change', updateBillPreview);
    checkOutInput.addEventListener('change', updateBillPreview);
  }

  /*
   * ---------------------------------------------------------------------------
   * Flash Message Auto-Dismiss
   * ---------------------------------------------------------------------------
   * Automatically dismiss alert messages after 5 seconds for a cleaner UX.
   */
  const alerts = document.querySelectorAll('.alert');

  alerts.forEach(function (alertElement) {
    setTimeout(function () {
      // Fade out the alert element smoothly
      alertElement.style.transition = 'opacity 0.5s';
      alertElement.style.opacity = '0';

      // Remove the element from the DOM after the fade completes
      setTimeout(function () {
        if (alertElement.parentNode) {
          alertElement.parentNode.removeChild(alertElement);
        }
      }, 500);
    }, 5000);
  });
});
