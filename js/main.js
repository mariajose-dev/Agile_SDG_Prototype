// ===================================
// NutriTrack - Main JavaScript File
// ===================================

// Mobile Menu Toggle
document.addEventListener('DOMContentLoaded', function() {
    const menuToggle = document.getElementById('menuToggle');
    const mainNav = document.getElementById('mainNav');
    
    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', function() {
            mainNav.classList.toggle('active');
        });
    }
    
    // Set today's date as default for meal logging
    const mealDateInput = document.getElementById('mealDate');
    if (mealDateInput) {
        const today = new Date().toISOString().split('T')[0];
        mealDateInput.value = today;
        mealDateInput.max = today; // Prevent future dates
    }
    
    // Initialize localStorage if not exists
    if (!localStorage.getItem('nutritrack_meals')) {
        localStorage.setItem('nutritrack_meals', JSON.stringify([]));
    }
    
    if (!localStorage.getItem('nutritrack_user')) {
        localStorage.setItem('nutritrack_user', JSON.stringify(null));
    }
});

// ===================================
// Form Handlers
// ===================================

// Login Form
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        if (email && password) {
            // Store user session (simple version)
            const user = {
                email: email,
                loggedIn: true,
                loginTime: new Date().toISOString()
            };
            localStorage.setItem('nutritrack_user', JSON.stringify(user));
            
            // Show success and redirect
            alert('Login successful! Welcome to NutriTrack!');
            window.location.href = 'log-meal.html';
        }
    });
}

// Signup Form
const signupForm = document.getElementById('signupForm');
if (signupForm) {
    signupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const fullName = document.getElementById('fullName').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const phone = document.getElementById('phone').value;
        const bloodGroup = document.getElementById('bloodGroup').value;
        const city = document.getElementById('city').value;
        
        if (fullName && email && password && phone && bloodGroup && city) {
            // Store user data
            const user = {
                fullName: fullName,
                email: email,
                phone: '+91' + phone,
                bloodGroup: bloodGroup,
                city: city,
                state: 'Kerala',
                country: 'India',
                signupDate: new Date().toISOString(),
                loggedIn: true
            };
            localStorage.setItem('nutritrack_user', JSON.stringify(user));
            
            // Show success and redirect
            alert('Account created successfully! Welcome to NutriTrack, ' + fullName + '!');
            window.location.href = 'log-meal.html';
        }
    });
}

// Meal Logging Form
const mealForm = document.getElementById('mealForm');
if (mealForm) {
    mealForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const foodName = document.getElementById('foodName').value;
        const mealType = document.querySelector('input[name="mealType"]:checked');
        const mealDate = document.getElementById('mealDate').value;
        
        if (foodName && mealType && mealDate) {
            // Create meal object
            const meal = {
                id: 'meal_' + Date.now(),
                foodName: foodName,
                mealType: mealType.value,
                mealDate: mealDate,
                timestamp: new Date().toISOString()
            };
            
            // Get existing meals
            let meals = JSON.parse(localStorage.getItem('nutritrack_meals') || '[]');
            meals.push(meal);
            
            // Save to localStorage
            localStorage.setItem('nutritrack_meals', JSON.stringify(meals));
            
            // Show success message
            const successMessage = document.getElementById('successMessage');
            if (successMessage) {
                successMessage.style.display = 'block';
                
                // Reset form
                mealForm.reset();
                
                // Reset date to today
                const today = new Date().toISOString().split('T')[0];
                document.getElementById('mealDate').value = today;
                
                // Uncheck radio buttons
                document.querySelectorAll('input[name="mealType"]').forEach(radio => {
                    radio.checked = false;
                });
                
                // Scroll to success message
                successMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }
    });
    
    // Quick meal click handlers
    const quickMeals = document.querySelectorAll('.quick-meal');
    quickMeals.forEach(meal => {
        meal.addEventListener('click', function() {
            const foodName = this.querySelector('h4').textContent;
            document.getElementById('foodName').value = foodName;
            
            // Scroll to form
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            // Focus on meal type
            document.querySelector('.meal-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
    });
}

// ===================================
// Meal History Display
// ===================================

// Load and display meal history
if (document.getElementById('mealsList')) {
    displayMealHistory();
}

function displayMealHistory() {
    const meals = JSON.parse(localStorage.getItem('nutritrack_meals') || '[]');
    const mealsList = document.getElementById('mealsList');
    const emptyState = document.getElementById('emptyState');
    
    if (meals.length === 0) {
        if (mealsList) mealsList.style.display = 'none';
        if (emptyState) emptyState.style.display = 'block';
        return;
    }
    
    if (mealsList) mealsList.style.display = 'block';
    if (emptyState) emptyState.style.display = 'none';
    
    // Sort meals by date (newest first)
    meals.sort((a, b) => new Date(b.mealDate) - new Date(a.mealDate));
    
    // Clear existing list (except sample entries for demo)
    // In production, you would clear and regenerate from localStorage
    
    // Update statistics
    updateMealStatistics(meals);
}

function updateMealStatistics(meals) {
    // Get meals from the last 7 days
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 7);
    
    const recentMeals = meals.filter(meal => {
        const mealDate = new Date(meal.mealDate);
        return mealDate >= weekAgo && mealDate <= today;
    });
    
    const breakfastCount = recentMeals.filter(m => m.mealType === 'Breakfast').length;
    const lunchCount = recentMeals.filter(m => m.mealType === 'Lunch').length;
    const dinnerCount = recentMeals.filter(m => m.mealType === 'Dinner').length;
    
    // You can update the UI with these counts if needed
}

// ===================================
// Utility Functions
// ===================================

// Format date for display
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-IN', options);
}

// Get meal icon based on type
function getMealIcon(mealType) {
    switch(mealType) {
        case 'Breakfast': return '🌅';
        case 'Lunch': return '☀️';
        case 'Dinner': return '🌙';
        default: return '🍽️';
    }
}

// Get meal color based on type
function getMealColor(mealType) {
    switch(mealType) {
        case 'Breakfast': return 'var(--primary-green)';
        case 'Lunch': return 'var(--primary-orange)';
        case 'Dinner': return 'var(--primary-blue)';
        default: return 'var(--text-dark)';
    }
}

// ===================================
// Animations on Scroll
// ===================================

// Add fade-in animation when elements come into view
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all cards
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
});

// ===================================
// User Session Management
// ===================================

// Check if user is logged in
function isUserLoggedIn() {
    const user = JSON.parse(localStorage.getItem('nutritrack_user'));
    return user && user.loggedIn;
}

// Get current user
function getCurrentUser() {
    return JSON.parse(localStorage.getItem('nutritrack_user'));
}

// Logout function
function logout() {
    localStorage.setItem('nutritrack_user', JSON.stringify(null));
    window.location.href = 'index.html';
}

// Update header if user is logged in
document.addEventListener('DOMContentLoaded', function() {
    if (isUserLoggedIn()) {
        const user = getCurrentUser();
        const authButtons = document.querySelector('.auth-buttons');
        
        // Optionally update header to show username and logout
        // This is commented out to keep the design consistent
        // Uncomment if you want to show user info in header
        
        /*
        if (authButtons && user.fullName) {
            authButtons.innerHTML = `
                <span style="color: white; margin-right: 1rem;">Hello, ${user.fullName.split(' ')[0]}!</span>
                <button onclick="logout()" class="btn btn-outline">Logout</button>
            `;
        }
        */
    }
});

console.log('NutriTrack initialized successfully! 🥗');
