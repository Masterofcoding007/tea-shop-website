(function () {
  'use strict';

  const STORAGE_KEY = 'teaShopSales';

  const products = [
    {
      id: 'tea',
      name: 'Tea',
      price: 15,
      imageUrl: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400&fit=crop'
    },
    {
      id: 'coffee',
      name: 'Coffee',
      price: 25,
      imageUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&fit=crop'
    },
    {
      id: 'vada',
      name: 'Vada',
      price: 30,
      imageUrl: 'https://images.unsplash.com/photo-1596797038530-2c897229f8d5?w=400&fit=crop'
    }
  ];

  let cart = [];

  const $ = (id) => document.getElementById(id);
  const productsGrid = $('products-grid');
  const cartItems = $('cart-items');
  const cartEmpty = $('cart-empty');
  const cartFooter = $('cart-footer');
  const cartTotalEl = $('cart-total');
  const invoiceSection = $('invoice-section');
  const invoiceIdEl = $('invoice-id');
  const invoiceDateEl = $('invoice-date');
  const invoiceTbody = $('invoice-tbody');
  const invoiceTotalEl = $('invoice-total');
  const reportOutput = $('report-output');
  const reportTitle = $('report-title');
  const reportSummary = $('report-summary');
  const reportTbody = $('report-tbody');

  function formatMoney(amount) {
    return '₹' + Number(amount).toFixed(0);
  }

  function renderProducts() {
    productsGrid.innerHTML = products.map(function (p) {
      return (
        '<article class="product-card" data-id="' + p.id + '">' +
          '<img src="' + p.imageUrl + '" alt="' + p.name + '" loading="lazy">' +
          '<div class="card-body">' +
            '<h3>' + p.name + '</h3>' +
            '<span class="price">' + formatMoney(p.price) + '</span>' +
            '<div class="add-row">' +
              '<label><span class="sr-only">Quantity</span>' +
              '<input type="number" min="1" value="1" data-qty>' +
              '</label>' +
              '<button type="button" class="btn btn-primary btn-add" data-add>Add to cart</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    productsGrid.querySelectorAll('[data-add]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const card = btn.closest('.product-card');
        const id = card.dataset.id;
        const qtyInput = card.querySelector('[data-qty]');
        const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
        addToCart(id, qty);
      });
    });
  }

  function addToCart(productId, quantity) {
    const product = products.find(function (p) { return p.id === productId; });
    if (!product) return;

    const existing = cart.find(function (line) { return line.productId === productId; });
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: quantity
      });
    }
    renderCart();
  }

  function removeFromCart(productId) {
    cart = cart.filter(function (line) { return line.productId !== productId; });
    renderCart();
  }

  function getCartSubtotal() {
    return cart.reduce(function (sum, line) {
      return sum + line.price * line.quantity;
    }, 0);
  }

  function renderCart() {
    if (cart.length === 0) {
      cartEmpty.hidden = false;
      cartFooter.hidden = true;
      cartItems.querySelectorAll('.cart-line').forEach(function (el) { el.remove(); });
      return;
    }

    cartEmpty.hidden = true;
    cartFooter.hidden = false;

    const lines = cartItems.querySelectorAll('.cart-line');
    lines.forEach(function (el) { el.remove(); });

    cart.forEach(function (line) {
      const lineTotal = line.price * line.quantity;
      const div = document.createElement('div');
      div.className = 'cart-line';
      div.innerHTML =
        '<div class="cart-line-info">' +
          '<span class="cart-line-name">' + line.name + '</span>' +
          '<span class="cart-line-meta">' + line.quantity + ' × ' + formatMoney(line.price) + '</span>' +
        '</div>' +
        '<span class="cart-line-total">' + formatMoney(lineTotal) + '</span>' +
        '<button type="button" class="cart-line-remove" data-remove="' + line.productId + '" aria-label="Remove">×</button>';
      cartItems.appendChild(div);
    });

    cartItems.querySelectorAll('[data-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        removeFromCart(btn.dataset.remove);
      });
    });

    cartTotalEl.textContent = formatMoney(getCartSubtotal());
  }

  function getSales() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveSales(sales) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sales));
  }

  function generateInvoice() {
    if (cart.length === 0) return;

    const id = 'INV-' + Date.now();
    const date = new Date().toISOString();
    const items = cart.map(function (line) {
      return {
        name: line.name,
        price: line.price,
        quantity: line.quantity
      };
    });
    const total = getCartSubtotal();
    const invoice = { id, date, items, total };

    const sales = getSales();
    sales.push(invoice);
    saveSales(sales);

    invoiceIdEl.textContent = id;
    invoiceDateEl.textContent = new Date(date).toLocaleString();
    invoiceTbody.innerHTML = items.map(function (item) {
      const amount = item.price * item.quantity;
      return (
        '<tr>' +
          '<td>' + item.name + '</td>' +
          '<td>' + item.quantity + '</td>' +
          '<td>' + formatMoney(item.price) + '</td>' +
          '<td>' + formatMoney(amount) + '</td>' +
        '</tr>'
      );
    }).join('');
    invoiceTotalEl.textContent = formatMoney(total);
    invoiceSection.hidden = false;
    invoiceSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    cart = [];
    renderCart();
  }

  function printInvoice() {
    window.print();
  }

  function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() &&
           a.getMonth() === b.getMonth() &&
           a.getDate() === b.getDate();
  }

  function sameMonth(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
  }

  function sameYear(a, b) {
    return a.getFullYear() === b.getFullYear();
  }

  function showReport(filterName, filterFn) {
    const sales = getSales();
    const now = new Date();
    const filtered = sales.filter(function (inv) {
      const d = new Date(inv.date);
      return filterFn(d, now);
    });

    const totalSum = filtered.reduce(function (sum, inv) { return sum + inv.total; }, 0);

    reportTitle.textContent = 'Sales: ' + filterName;
    reportSummary.textContent = filtered.length + ' sale(s). Total: ' + formatMoney(totalSum);
    reportTbody.innerHTML = filtered.length === 0
      ? '<tr><td colspan="3">No sales in this period.</td></tr>'
      : filtered.map(function (inv) {
          const itemsSummary = inv.items.map(function (i) {
            return i.quantity + '× ' + i.name;
          }).join(', ');
          return (
            '<tr>' +
              '<td>' + new Date(inv.date).toLocaleString() + '</td>' +
              '<td>' + itemsSummary + '</td>' +
              '<td>' + formatMoney(inv.total) + '</td>' +
            '</tr>'
          );
        }).join('');

    reportOutput.hidden = false;
    reportOutput.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function init() {
    renderProducts();
    renderCart();

    $('clear-cart').addEventListener('click', function () {
      cart = [];
      renderCart();
    });

    $('generate-invoice').addEventListener('click', generateInvoice);
    $('print-invoice').addEventListener('click', printInvoice);

    $('report-today').addEventListener('click', function () {
      showReport('Today', sameDay);
    });
    $('report-month').addEventListener('click', function () {
      showReport('This month', sameMonth);
    });
    $('report-year').addEventListener('click', function () {
      showReport('This year', sameYear);
    });
  }

  init();
})();
