
const photo = {
  Cement:"https://images.pexels.com/photos/5691622/pexels-photo-5691622.jpeg?auto=compress&cs=tinysrgb&w=800",
  Bricks:"https://images.pexels.com/photos/2219024/pexels-photo-2219024.jpeg?auto=compress&cs=tinysrgb&w=800",
  Steel:"https://images.pexels.com/photos/162553/keys-workshop-mechanic-tools-162553.jpeg?auto=compress&cs=tinysrgb&w=800",
  Wood:"https://images.pexels.com/photos/129733/pexels-photo-129733.jpeg?auto=compress&cs=tinysrgb&w=800",
  Tiles:"https://images.pexels.com/photos/6585759/pexels-photo-6585759.jpeg?auto=compress&cs=tinysrgb&w=800",
  Other:"https://images.pexels.com/photos/159306/construction-site-build-construction-work-159306.jpeg?auto=compress&cs=tinysrgb&w=800"
};

const icons = {
  Cement:"🧱",Bricks:"🏠",Steel:"🏗️",
  Wood:"🪵",Tiles:"🟫",Other:"🧰"
};

// Illustrative reference prices. Update these with verified local quotes.
// Comparison is per matching unit and comparable quality.
const products = [
  {
    id:1,name:"Premium Cement",category:"Cement",
    price:340,marketPrice:408,buyPrice:420,
    condition:"New",quantity:"50 kg bag",
    location:"Hyderabad",seller:"BuildMart",
    phone:"9876543210",
    description:"Quality cement for strong construction.",
    image:photo.Cement,unit:"per 50 kg bag"
  },
  {
    id:2,name:"Red Clay Bricks",category:"Bricks",
    price:8,marketPrice:11,buyPrice:12,
    condition:"Good",quantity:"Per brick",
    location:"Secunderabad",seller:"Brick House",
    phone:"9876543211",
    description:"Strong reusable red clay bricks.",
    image:photo.Bricks,unit:"per brick"
  },
  {
    id:3,name:"Steel Rods",category:"Steel",
    price:65,marketPrice:61,buyPrice:78,
    condition:"Good",quantity:"Per kg",
    location:"Kukatpally",seller:"Steel Point",
    phone:"9876543212",
    description:"Steel rods for construction work.",
    image:photo.Steel,unit:"per kg"
  },
  {
    id:4,name:"Wooden Planks",category:"Wood",
    price:450,marketPrice:null,buyPrice:600,
    condition:"Used",quantity:"Per piece",
    location:"Miyapur",seller:"Wood Works",
    phone:"9876543213",
    description:"Reusable wooden planks.",
    image:photo.Wood,unit:"per piece"
  },
  {
    id:5,name:"Designer Floor Tiles",category:"Tiles",
    price:35,marketPrice:85,buyPrice:50,
    condition:"New",quantity:"Per sq.ft.",
    location:"Madhapur",seller:"Tile Studio",
    phone:"9876543214",
    description:"Decorative floor tiles.",
    image:photo.Tiles,unit:"per sq.ft."
  },
  {
    id:6,name:"Construction Tools",category:"Other",
    price:850,marketPrice:null,buyPrice:1200,
    condition:"Good",quantity:"Per set",
    location:"LB Nagar",seller:"Tool Centre",
    phone:"9876543215",
    description:"Useful construction tools.",
    image:photo.Other,unit:"per set"
  }
];

let listings=JSON.parse(localStorage.getItem("rematixListings"))||[];
let cart=JSON.parse(localStorage.getItem("rematixCart"))||[];
let orders=JSON.parse(localStorage.getItem("rematixOrders"))||[];
let feedbacks=JSON.parse(localStorage.getItem("rematixFeedback"))||[];
let selectedCategory="All";
let rating=0;

function saveData(){
  localStorage.setItem("rematixListings",JSON.stringify(listings));
  localStorage.setItem("rematixCart",JSON.stringify(cart));
  localStorage.setItem("rematixOrders",JSON.stringify(orders));
  localStorage.setItem("rematixFeedback",JSON.stringify(feedbacks));
}

function safeText(value){
  return String(value??"").replace(/[&<>"']/g,char=>({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[char]));
}

function showToast(message){
  const toast=document.getElementById("toast");
  toast.textContent=message;
  toast.classList.add("show");
  setTimeout(()=>toast.classList.remove("show"),2600);
}

function imageFallback(img,icon="🏗️"){
  const box=document.createElement("div");
  box.className="photo-fallback";
  box.textContent=icon;
  img.replaceWith(box);
}

function toggleMenu(){
  document.getElementById("navMenu").classList.toggle("open");
}

function showPage(id){
  document.querySelectorAll(".page").forEach(page=>{
    page.classList.remove("active");
  });

  const page=document.getElementById(id);
  if(!page)return;

  page.classList.add("active");
  document.getElementById("navMenu").classList.remove("open");

  if(id==="home")renderHome();
  if(id==="buy")renderBuy();
  if(id==="sell")renderListings();
  if(id==="cart")renderCart();
  if(id==="checkout")renderCheckoutSummary();
  if(id==="tracking")renderTracking();
  if(id==="feedback")renderFeedback();

  window.scrollTo({top:0,behavior:"smooth"});
}

function allMaterials(){
  return [...products,...listings];
}

function getMarketComparison(p){
  const market=Number(p.marketPrice);
  if(!p.marketPrice||!Number.isFinite(market)||market<=0){
    return `<div class="price-compare">
      <p>🏪 Market reference price not available</p>
      <p class="unknown-price">Please compare with a local supplier quote.</p>
    </div>`;
  }

  const difference=market-Number(p.price);
  const percentage=(Math.abs(difference)/market)*100;

  if(difference>0){
    return `<div class="price-compare">
      <p>🏪 Market reference: <b>₹${market.toLocaleString("en-IN")}</b></p>
      <p class="saving">🎉 You save ₹${difference.toLocaleString("en-IN")} (${percentage.toFixed(1)}%)</p>
      <small>Per ${safeText(p.unit||"listed unit")}</small>
    </div>`;
  }

  if(difference<0){
    return `<div class="price-compare">
      <p>🏪 Market reference: <b>₹${market.toLocaleString("en-IN")}</b></p>
      <p class="higher-price">Market reference is lower by ₹${Math.abs(difference).toLocaleString("en-IN")} (${percentage.toFixed(1)}%)</p>
      <small>Per ${safeText(p.unit||"listed unit")}</small>
    </div>`;
  }

  return `<div class="price-compare">
    <p>🏪 Market reference: <b>₹${market.toLocaleString("en-IN")}</b></p>
    <p class="saving">Same as reference price</p>
  </div>`;
}

function productCard(p){
  const icon=icons[p.category]||"🧰";
  const image=p.image||photo[p.category]||photo.Other;

  return `
  <article class="product-card">
    <div class="product-photo">
      <img src="${safeText(image)}"
        alt="${safeText(p.name)}"
        loading="lazy"
        onerror="imageFallback(this,'${icon}')">
    </div>
    <div class="product-body">
      <span class="tag">${safeText(p.condition)}</span>
      <h3>${safeText(p.name)}</h3>
      <p>📦 ${safeText(p.quantity)}</p>
      <p>📍 ${safeText(p.location)}</p>
      <p>👤 Seller: ${safeText(p.seller)}</p>

      <div class="product-price">
        ₹${Number(p.price).toLocaleString("en-IN")}
      </div>
      <small>REMATIX listed price</small>

      ${getMarketComparison(p)}

      <p>Quality: ${safeText(p.condition)}</p>
      <p>${safeText(p.description||"Construction material listing.")}</p>

      <div class="product-actions">
        <button class="add-cart" onclick="addToCart(${Number(p.id)})">🛒 Add to Cart</button>
        <button class="details-btn" onclick="showDetails(${Number(p.id)})">Details</button>
      </div>
    </div>
  </article>`;
}

function renderHome(){
  document.getElementById("homeProducts").innerHTML=
    allMaterials().slice(0,3).map(productCard).join("");
}

function renderBuy(){
  const search=(document.getElementById("materialSearch")?.value||"").toLowerCase();

  const filtered=allMaterials().filter(p=>{
    const matchesCategory=selectedCategory==="All"||p.category===selectedCategory;
    const matchesSearch=(p.name+" "+p.category+" "+p.location).toLowerCase().includes(search);
    return matchesCategory&&matchesSearch;
  });

  document.getElementById("buyProducts").innerHTML=filtered.length
    ?filtered.map(productCard).join("")
    :`<div class="empty-state">🔎 No materials found. Try another search.</div>`;
}

function setFilter(category,button){
  selectedCategory=category;
  document.querySelectorAll(".filter-chip").forEach(b=>b.classList.remove("selected"));
  button.classList.add("selected");
  renderBuy();
}

function filterCategory(category){
  showPage("buy");
  selectedCategory=category;

  document.querySelectorAll(".filter-chip").forEach(button=>{
    button.classList.toggle(
      "selected",
      button.textContent.trim().startsWith(category)
    );
  });

  renderBuy();
}

function showDetails(id){
  const p=allMaterials().find(item=>item.id===id);
  if(!p)return;

  const icon=icons[p.category]||"🧰";
  const image=p.image||photo[p.category]||photo.Other;

  document.getElementById("productDetail").innerHTML=`
    <button class="text-link" onclick="showPage('buy')">← Back to materials</button>
    <div class="detail-layout">
      <div class="product-photo">
        <img src="${safeText(image)}"
          alt="${safeText(p.name)}"
          onerror="imageFallback(this,'${icon}')">
      </div>
      <div>
        <span class="tag">${safeText(p.condition)}</span>
        <h2>${safeText(p.name)}</h2>
        <p>${safeText(p.description||"Construction material listing.")}</p>
        <div class="product-price">₹${Number(p.price).toLocaleString("en-IN")}</div>
        <p>REMATIX listed price</p>
        ${getMarketComparison(p)}
        <p>Quantity: ${safeText(p.quantity)}</p>
        <p>Category: ${safeText(p.category)}</p>
        <p>Location: ${safeText(p.location)}</p>
        <p>Seller: ${safeText(p.seller)}</p>
        <p>Contact: ${safeText(p.phone)}</p>
        <button class="btn btn-primary" onclick="addToCart(${Number(p.id)})">Add to Cart</button>
        <button class="btn btn-light" onclick="contactSeller('${safeText(p.phone)}')">Contact Seller</button>
      </div>
    </div>`;

  showPage("product");
}

function contactSeller(phone){
  showToast("Seller contact: "+phone);
}

function addToCart(id){
  const p=allMaterials().find(item=>item.id===id);
  if(!p)return;

  const existing=cart.find(item=>item.id===id);

  if(existing){
    existing.quantity++;
  }else{
    cart.push({...p,quantity:1});
  }

  saveData();
  updateCartCount();
  showToast(p.name+" added to cart!");
}

function updateCartCount(){
  document.getElementById("cartCount").textContent=
    cart.reduce((sum,item)=>sum+item.quantity,0);
}

function renderCart(){
  const container=document.getElementById("cartContent");

  if(!cart.length){
    container.innerHTML=`
      <div class="empty-state">
        🛒 Your cart is empty.<br><br>
        <button class="btn btn-primary" onclick="showPage('buy')">Explore Materials</button>
      </div>`;
    return;
  }

  const total=cart.reduce((sum,item)=>sum+item.price*item.quantity,0);

  container.innerHTML=`
    <div class="cart-layout">
      <div>
        ${cart.map(item=>`
          <div class="cart-row">
            <div>
              <h3>${safeText(item.name)}</h3>
              <p>₹${item.price} × ${item.quantity}</p>
              <b>₹${(item.price*item.quantity).toLocaleString("en-IN")}</b>
            </div>
            <div>
              <button onclick="changeQuantity(${Number(item.id)},-1)">−</button>
              ${item.quantity}
              <button onclick="changeQuantity(${Number(item.id)},1)">+</button>
              <button onclick="removeFromCart(${Number(item.id)})">Remove ✕</button>
            </div>
          </div>`).join("")}
      </div>
      <aside class="cart-summary">
        <h2>Order Summary</h2>
        <p><span>Subtotal</span><b>₹${total.toLocaleString("en-IN")}</b></p>
        <p><span>Delivery</span><b>To be arranged</b></p>
        <hr>
        <h3><span>Total</span><span>₹${total.toLocaleString("en-IN")}</span></h3>
        <button class="btn btn-primary full-btn" onclick="showPage('checkout')">Proceed to Checkout →</button>
      </aside>
    </div>`;
}

function changeQuantity(id,change){
  const item=cart.find(p=>p.id===id);
  if(!item)return;

  item.quantity+=change;

  if(item.quantity<=0){
    cart=cart.filter(p=>p.id!==id);
  }

  saveData();
  updateCartCount();
  renderCart();
}

function removeFromCart(id){
  cart=cart.filter(item=>item.id!==id);
  saveData();
  updateCartCount();
  renderCart();
  showToast("Item removed from cart");
}

// SELL MATERIALS
document.getElementById("sellForm").addEventListener("submit",function(e){
  e.preventDefault();

  const category=document.getElementById("sellCategory").value;

  const listing={
    id:Date.now(),
    name:document.getElementById("sellName").value.trim(),
    category:category,
    condition:document.getElementById("sellCondition").value,
    quantity:document.getElementById("sellQty").value+" "+document.getElementById("sellUnit").value,
    price:Number(document.getElementById("sellPrice").value),
    marketPrice:Number(document.getElementById("sellMarketPrice").value)||null,
    buyPrice:Number(document.getElementById("sellBuyPrice").value)||null,
    location:document.getElementById("sellLocation").value.trim(),
    seller:document.getElementById("sellerName").value.trim(),
    phone:document.getElementById("sellerPhone").value.trim(),
    description:document.getElementById("sellDescription").value.trim(),
    image:document.getElementById("sellImage").value.trim()||photo[category],
    unit:document.getElementById("sellUnit").value
  };

  listings.unshift(listing);
  saveData();
  this.reset();
  renderListings();
  renderHome();
  showToast("Your material listing is published!");
});

function renderListings(){
  const container=document.getElementById("userListings");

  container.innerHTML=listings.length
    ?listings.map(productCard).join("")
    :`<div class="empty-state">Your new material listings will appear here.</div>`;
}

// CHECKOUT
function renderCheckoutSummary(){
  const total=cart.reduce((sum,item)=>sum+item.price*item.quantity,0);

  document.getElementById("checkoutSummary").innerHTML=`
    <h3>Order Summary</h3>
    ${cart.map(item=>`
      <p>${safeText(item.name)} × ${item.quantity}
      <b>₹${(item.price*item.quantity).toLocaleString("en-IN")}</b></p>
    `).join("")}
    <hr>
    <h3>Total: ₹${total.toLocaleString("en-IN")}</h3>
    <p class="form-footnote">Demo checkout only. No real payment is processed.</p>`;
}

document.getElementById("checkoutForm").addEventListener("submit",function(e){
  e.preventDefault();

  if(!cart.length){
    showToast("Your cart is empty!");
    showPage("buy");
    return;
  }

  const order={
    id:"RM"+Math.floor(100000+Math.random()*900000),
    date:new Date().toLocaleDateString(),
    items:[...cart],
    total:cart.reduce((sum,item)=>sum+item.price*item.quantity,0),
    customer:document.getElementById("customerName").value,
    phone:document.getElementById("customerPhone").value,
    address:document.getElementById("customerAddress").value,
    city:document.getElementById("customerCity").value,
    payment:document.getElementById("paymentMethod").value,
    deliveryPerson:"oliva david",
    deliveryPhone:"9876543210",
    returnStatus:"Not requested"
  };

  orders.unshift(order);
  cart=[];
  saveData();
  updateCartCount();
  this.reset();

  showToast("Demo order placed! ID: "+order.id);
  showPage("tracking");
});

// TRACKING AND RETURNS
function renderTracking(){
  const container=document.getElementById("trackingContent");

  if(!orders.length){
    container.innerHTML=`
      <div class="empty-state">
        📦 No orders yet. Place a demo order to see tracking details.
        <br><br>
        <button class="btn btn-primary" onclick="showPage('buy')">Explore Materials</button>
      </div>`;
    return;
  }

  container.innerHTML=orders.map(order=>`
    <div class="tracking-card">
      <h3>Order ID: ${safeText(order.id)}</h3>
      <p>Order date: ${safeText(order.date)} · Total: ₹${Number(order.total).toLocaleString("en-IN")}</p>

      <div class="timeline">
        <div class="timeline-step"><b>Order confirmed</b><p>Your order has been placed.</p></div>
        <div class="timeline-step"><b>Preparing materials</b><p>Your materials are being prepared.</p></div>
        <div class="timeline-step"><b>Ready for dispatch</b><p>Order is awaiting dispatch.</p></div>
        <div class="timeline-step"><b>Out for delivery</b><p>Delivery partner will contact you.</p></div>
        <div class="timeline-step"><b>Delivered</b><p>Delivery completion stage.</p></div>
      </div>

      <div class="delivery-info">
        <b>🚚 Delivery Partner Details</b><br>
        Name: ${safeText(order.deliveryPerson)}<br>
        Contact: ${safeText(order.deliveryPhone)}<br>
        Delivery Address: ${safeText(order.address)}, ${safeText(order.city)}
      </div>

      <div class="return-status">
        Return status: <b>${safeText(order.returnStatus||"Not requested")}</b>
        ${order.returnReason?`<br>Reason: ${safeText(order.returnReason)}`:""}
      </div>

      ${order.returnStatus==="Return Requested"?
        `<p class="form-footnote">Your demo return request has been recorded.</p>`:
        `<button class="return-button" onclick="requestReturn('${safeText(order.id)}')">↩ Request Return</button>`
      }

      <p class="form-footnote">Demo tracking only. This is not live GPS tracking.</p>
    </div>
  `).join("");
}

function requestReturn(orderId){
  const order=orders.find(o=>o.id===orderId);
  if(!order)return;

  const reason=prompt(
    "Select or enter your return reason:\n1. Damaged material\n2. Wrong product\n3. Quality issue\n4. Other"
  );

  if(!reason||!reason.trim())return;

  order.returnStatus="Return Requested";
  order.returnReason=reason.trim();

  saveData();
  renderTracking();
  showToast("Return request submitted!");
}

// FEEDBACK AND STAR RATINGS
function setRating(value){
  rating=value;

  document.querySelectorAll("#ratingStars button").forEach((star,index)=>{
    star.classList.toggle("active",index<value);
  });
}

document.getElementById("feedbackForm").addEventListener("submit",function(e){
  e.preventDefault();

  if(rating===0){
    showToast("Please select a star rating!");
    return;
  }

  const feedback={
    id:Date.now(),
    name:document.getElementById("feedbackName").value.trim(),
    order:document.getElementById("feedbackOrder").value.trim(),
    rating:rating,
    type:document.getElementById("feedbackType").value,
    message:document.getElementById("feedbackMessage").value.trim(),
    date:new Date().toLocaleDateString()
  };

  feedbacks.unshift(feedback);
  saveData();

  this.reset();
  rating=0;
  setRating(0);
  renderFeedback();
  showToast("Thank you for your feedback! 💚");
});

function renderFeedback(){
  const container=document.getElementById("feedbackList");
  if(!container)return;

  if(!feedbacks.length){
    container.innerHTML=`
      <div class="empty-state">
        No reviews yet. Be the first to share your experience!
      </div>`;
    return;
  }

  container.innerHTML=feedbacks.map(f=>`
    <article class="feedback-card">
      <div class="review-stars">
        ${"★".repeat(f.rating)}${"☆".repeat(5-f.rating)}
      </div>
      <h3>${safeText(f.name)}</h3>
      <small>${safeText(f.type)} · ${safeText(f.date)}</small>
      <p>${safeText(f.message)}</p>
      ${f.order?`<small>Order: ${safeText(f.order)}</small>`:""}
    </article>
  `).join("");
}

// REMI CHATBOT
function toggleChat(){
  document.getElementById("chatWindow").classList.toggle("open");
}

document.getElementById("chatForm").addEventListener("submit",function(e){
  e.preventDefault();

  const input=document.getElementById("chatInput");
  const message=input.value.trim();
  if(!message)return;

  const box=document.getElementById("chatMessages");

  const user=document.createElement("div");
  user.className="user-message";
  user.textContent=message;
  box.appendChild(user);

  const q=message.toLowerCase();
  let reply="You can explore Buy Materials, list your stock in Sell Materials, or check your orders in Track Order.";

  if(q.includes("cement")){
    reply="You can find cement listings in Buy Materials. Compare the listed price, reference market price and condition.";
  }else if(q.includes("brick")){
    reply="Open Buy Materials and select Bricks to explore available brick listings.";
  }else if(q.includes("steel")){
    reply="Visit Buy Materials and choose Steel to explore steel listings and price comparisons.";
  }else if(q.includes("price")||q.includes("compare")||q.includes("market")){
    reply="Each product card shows the REMATIX listed price and an indicative market reference price when available. Actual rates may vary by location and quality.";
  }else if(q.includes("buy")||q.includes("purchase")){
    reply="Open Buy Materials, select your material and click Add to Cart. Then proceed to checkout.";
  }else if(q.includes("sell")){
    reply="Open Sell Materials, fill in your material details, enter your selling price and optional market reference price, then publish your listing.";
  }else if(q.includes("return")){
    reply="Open Track Order and click Request Return on your order to submit a demo return request.";
  }else if(q.includes("feedback")||q.includes("review")||q.includes("rating")){
    reply="Open Feedback, select your star rating, write your review and submit it.";
  }else if(q.includes("track")||q.includes("order")){
    reply="After placing a demo order, open Track Order to view order details and delivery partner information.";
  }else if(q.includes("contact")){
    reply="Click Details on a product card to view seller contact information.";
  }else if(q.includes("hello")||q.includes("hi")){
    reply="Hello! 👋 Welcome to REMATIX. What construction material are you looking for?";
  }

  const bot=document.createElement("div");
  bot.className="bot-message";
  bot.textContent=reply;
  box.appendChild(bot);

  input.value="";
  box.scrollTop=box.scrollHeight;
});

// INITIAL PAGE LOAD
renderHome();
renderBuy();
renderListings();
renderFeedback();
updateCartCount();
