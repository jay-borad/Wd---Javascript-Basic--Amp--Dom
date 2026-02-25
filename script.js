// Global inventory data
let inventory = JSON.parse(localStorage.getItem('shoppingInventory')) || [
    { name: "Bbal High Projects", category: "White Margiela", color: "White", quantity: 2, price: 49 },
    { name: "Maison Margiela", category: "Future Sneakers", color: "White", quantity: 1, price: 70 },
    { name: "Our Legacy", category: "Brushed Scarf", color: "Brown", quantity: 1, price: 49 }
];

// Save to localStorage (file handling equivalent)
function saveInventory() {
    localStorage.setItem('shoppingInventory', JSON.stringify(inventory));
}

// Display success/error messages
function showMessage(msg, isError = false) {
    const successEl = document.getElementById('successMsg');
    const errorEl = document.getElementById('errorMsg');
    
    if (isError) {
        successEl.style.display = 'none';
        errorEl.textContent = msg;
        errorEl.style.display = 'block';
    } else {
        errorEl.style.display = 'none';
        successEl.textContent = msg;
        successEl.style.display = 'block';
    }
    
    setTimeout(() => {
        successEl.style.display = 'none';
        errorEl.style.display = 'none';
    }, 3000);
}

// Show/hide sections with form reset
function showSection(section) {
    document.querySelectorAll('.form-container').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('input').forEach(input => {
        input.value = '';
        input.classList.remove('error');
    });
    document.querySelectorAll('.error-msg').forEach(msg => msg.style.display = 'none');
    
    if (section === 'main') {
        document.getElementById('mainMenu').style.display = 'block';
    } else if (section === 'display') {
        document.getElementById('displaySection').classList.add('active');
        displayInventory();
    } else {
        document.getElementById(`${section}Section`).classList.add('active');
    }
    
    document.getElementById('mainMenu').style.display = section === 'main' ? 'block' : 'none';
}

// Input validation
function validateForm(inputs, errorIds) {
    let isValid = true;
    inputs.forEach((inputId, index) => {
        const input = document.getElementById(inputId);
        const errorEl = document.getElementById(errorIds[index]);
        
        input.classList.remove('error');
        errorEl.style.display = 'none';
        
        if (!input.value.trim()) {
            input.classList.add('error');
            errorEl.style.display = 'block';
            isValid = false;
        } else if (input.type === 'number' && (input.value === '' || parseFloat(input.value) < 0)) {
            input.classList.add('error');
            errorEl.textContent = 'Valid number required!';
            errorEl.style.display = 'block';
            isValid = false;
        }
    });
    return isValid;
}

// Display inventory (exact screenshot match)
function displayInventory() {
    const container = document.getElementById('inventoryList');
    const totalEl = document.getElementById('totalItems');
    
    if (inventory.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; font-size: 18px;">📭 Inventory is empty!</p>';
        totalEl.textContent = 'Total Items: 0';
        return;
    }
    
    let html = '';
    inventory.forEach((item, index) => {
        const heart = index % 2 === 0 ? '♡' : '♥';
        html += `
            <div class="inventory-card">
                <div class="item-row">
                    <span class="heart">${heart}</span>
                    <span style="flex: 1; margin-left: 10px;">${item.name}</span>
                    <div style="text-align: right;">
                        <div>${item.category}</div>
                        <div style="font-size: 12px; opacity: 0.9;">${item.color}</div>
                    </div>
                </div>
                <div class="item-row">
                    <div class="qty-controls">
                        <button class="qty-btn" onclick="updateQty(${index}, -1)">−</button>
                        <span style="font-weight: 700; font-size: 18px;">${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQty(${index}, 1)">+</button>
                    </div>
                    <span class="price">$${item.price}</span>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
    totalEl.textContent = `Total Items: ${inventory.length}`;
}

// Add new item
function addItem() {
    const inputs = ['addName', 'addCategory', 'addColor', 'addQty', 'addPrice'];
    const errorIds = ['addNameError', 'addCategoryError', 'addColorError', 'addQtyError', 'addPriceError'];
    
    if (!validateForm(inputs, errorIds)) return;
    
    const newItem = {
        name: document.getElementById('addName').value.trim(),
        category: document.getElementById('addCategory').value.trim(),
        color: document.getElementById('addColor').value.trim(),
        quantity: parseInt(document.getElementById('addQty').value),
        price: parseFloat(document.getElementById('addPrice').value)
    };
    
    inventory.push(newItem);
    saveInventory();
    showMessage('✅ Item added successfully!');
    showSection('display');
}

// Update quantity
function updateQuantity() {
    const inputs = ['updateName', 'updateQty'];
    const errorIds = ['updateNameError', 'updateQtyError'];
    
    if (!validateForm(inputs, errorIds)) return;
    
    const name = document.getElementById('updateName').value.trim().toLowerCase();
    const newQty = parseInt(document.getElementById('updateQty').value);
    
    const item = inventory.find(item => item.name.toLowerCase() === name);
    if (item) {
        item.quantity = newQty;
        saveInventory();
        showMessage('✅ Quantity updated successfully!');
        showSection('display');
    } else {
        showMessage('❌ Item not found!', true);
    }
}

// Remove item
function removeItem() {
    const nameInput = document.getElementById('removeName');
    if (!nameInput.value.trim()) {
        document.getElementById('removeNameError').style.display = 'block';
        return;
    }
    
    const name = nameInput.value.trim().toLowerCase();
    const initialLength = inventory.length;
    inventory = inventory.filter(item => item.name.toLowerCase() !== name);
    
    if (inventory.length < initialLength) {
        saveInventory();
        showMessage('✅ Item removed successfully!');
    } else {
        showMessage('❌ Item not found!', true);
    }
    showSection('display');
}

// Search items
function searchItems() {
    const keywordInput = document.getElementById('searchKeyword');
    const keyword = keywordInput.value.trim().toLowerCase();
    
    if (!keyword) {
        document.getElementById('searchKeywordError').style.display = 'block';
        return;
    }
    
    const results = inventory.filter(item => 
        item.name.toLowerCase().includes(keyword) || 
        item.category.toLowerCase().includes(keyword)
    );
    
    const resultsEl = document.getElementById('searchResults');
    if (results.length === 0) {
        resultsEl.innerHTML = '<p style="color: #666;">❌ No items found!</p>';
    } else {
        let html = `<h4 style="margin-bottom: 15px;">Found ${results.length} item(s):</h4><ul style="list-style: none;">`;
        results.forEach(item => {
            html += `<li style="padding: 10px; border-bottom: 1px solid #eee;">${item.name} (${item.category}) - Qty: ${item.quantity}, $${item.price}</li>`;
        });
        html += '</ul>';
        resultsEl.innerHTML = html;
    }
    resultsEl.style.display = 'block';
}

// Quick quantity update from display
function updateQty(index, change) {
    if (inventory[index]) {
        inventory[index].quantity = Math.max(0, inventory[index].quantity + change);
        saveInventory();
        displayInventory();
        showMessage('✅ Quantity updated!');
    }
}

// Exit confirmation
function confirmExit() {
    if (confirm('Are you sure you want to exit?')) {
        showMessage('👋 Thank you for using Shopping Bag Inventory!');
        showSection('main');
    }
}

// Initialize app on load
document.addEventListener('DOMContentLoaded', function() {
    saveInventory();
    showSection('main');
});
