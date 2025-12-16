// Main Application Logic for Communication Hub
let avatarController = null;
let categories = [];
let currentCategory = null;
let isAPIConnected = false;

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', function () {
    initializeAvatar();
    loadCategories();
    setupEventListeners();
});

// Initialize Three.js Avatar (pre-loading strategy as suggested)
function initializeAvatar() {
    const container = document.getElementById('avatarContainer');
    if (container) {
        avatarController = new AvatarController(container);

        // Listen for avatar ready event
        window.addEventListener('avatarReady', function () {
            console.log('✅ Avatar loaded successfully!');
        });
    }
}

// Load categories from API with fallback
async function loadCategories() {
    try {
        const response = await fetch(config.apiEndpoints.categories);

        if (!response.ok) {
            throw new Error('API not responding');
        }

        const data = await response.json();

        if (data.success) {
            categories = data.data;
            isAPIConnected = true;
            renderTabs(categories);

            // Load first category by default
            if (categories.length > 0) {
                loadCategoryPhrases(categories[0].id);
            }
        } else {
            throw new Error('Invalid API response');
        }
    } catch (error) {
        console.error('⚠️ API Connection Error:', error);

        // Use demo/fallback data when API is not available
        loadDemoData();
    }
}

// Load demo data when backend is not running
function loadDemoData() {
    console.log('📦 Loading demo data (Backend not running)');

    isAPIConnected = false;

    // Demo categories
    categories = [
        { id: 1, name_ar: 'عام', name_en: 'General', icon: '💬', sort_order: 1 },
        { id: 2, name_ar: 'المستندات', name_en: 'Documents', icon: '📄', sort_order: 2 },
        { id: 3, name_ar: 'الماليات', name_en: 'Financial', icon: '💰', sort_order: 3 }
    ];

    renderTabs(categories);

    // Load demo phrases for first category
    loadDemoPhrases(1);
}

// Demo phrases (when API is not available)
const demoPhrases = {
    1: [ // General
        { id: 1, title_ar: 'أهلاً بك', animation_file: 'welcome.glb', duration: 2.5 },
        { id: 2, title_ar: 'تفضل بالجلوس', animation_file: 'sit_down.glb', duration: 2.0 },
        { id: 3, title_ar: 'انتظر قليلاً', animation_file: 'wait.glb', duration: 2.0 },
        { id: 4, title_ar: 'شكراً لك', animation_file: 'thank_you.glb', duration: 1.5 },
        { id: 5, title_ar: 'من فضلك', animation_file: 'please.glb', duration: 1.5 },
        { id: 6, title_ar: 'نعم', animation_file: 'yes.glb', duration: 1.0 },
        { id: 7, title_ar: 'لا', animation_file: 'no.glb', duration: 1.0 },
        { id: 8, title_ar: 'عفواً', animation_file: 'sorry.glb', duration: 1.5 }
    ],
    2: [ // Documents
        { id: 9, title_ar: 'هات البطاقة', animation_file: 'give_card.glb', duration: 2.5 },
        { id: 10, title_ar: 'صورة شهادة الميلاد', animation_file: 'birth_certificate.glb', duration: 3.0 },
        { id: 11, title_ar: 'التوقيع هنا', animation_file: 'sign_here.glb', duration: 2.0 },
        { id: 12, title_ar: 'صورة ضوئية', animation_file: 'photocopy.glb', duration: 2.0 },
        { id: 13, title_ar: 'املأ الاستمارة', animation_file: 'fill_form.glb', duration: 2.5 },
        { id: 14, title_ar: 'أحضر الأصل', animation_file: 'bring_original.glb', duration: 2.5 }
    ],
    3: [ // Financial
        { id: 15, title_ar: 'ادفع في الخزنة', animation_file: 'pay_cashier.glb', duration: 2.5 },
        { id: 16, title_ar: 'هات الفكة', animation_file: 'bring_change.glb', duration: 2.0 },
        { id: 17, title_ar: 'المبلغ المطلوب', animation_file: 'required_amount.glb', duration: 2.5 },
        { id: 18, title_ar: 'استلم الإيصال', animation_file: 'receive_receipt.glb', duration: 2.0 },
        { id: 19, title_ar: 'الدفع نقداً', animation_file: 'cash_payment.glb', duration: 2.0 },
        { id: 20, title_ar: 'بطاقة الائتمان', animation_file: 'credit_card.glb', duration: 2.0 }
    ]
};

function loadDemoPhrases(categoryId) {
    const phrases = demoPhrases[categoryId] || [];
    renderPhrases(phrases);

    // Show info about demo mode
    showInfoMessage('🔧 وضع التجربة - لتفعيل البيانات الكاملة قم بتشغيل Backend Server');
}

// Render category tabs
function renderTabs(categories) {
    const tabsHeader = document.getElementById('tabsHeader');
    if (!tabsHeader) return;

    tabsHeader.innerHTML = '';

    categories.forEach((category, index) => {
        const tab = document.createElement('button');
        tab.className = 'tab' + (index === 0 ? ' active' : '');
        tab.innerHTML = `${category.icon} ${category.name_ar}`;
        tab.dataset.categoryId = category.id;

        tab.addEventListener('click', function () {
            // Remove active class from all tabs
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            this.classList.add('active');

            // Load phrases for this category
            if (isAPIConnected) {
                loadCategoryPhrases(category.id);
            } else {
                loadDemoPhrases(category.id);
            }
        });

        tabsHeader.appendChild(tab);
    });
}

// Load phrases for a specific category from API
async function loadCategoryPhrases(categoryId) {
    try {
        const response = await fetch(`${config.apiEndpoints.phrases}?category_id=${categoryId}`);
        const data = await response.json();

        if (data.success) {
            renderPhrases(data.data);
            currentCategory = categoryId;
        } else {
            showError('فشل تحميل الجمل');
        }
    } catch (error) {
        console.error('Error loading phrases:', error);
        // Fallback to demo data
        loadDemoPhrases(categoryId);
    }
}

// Render phrase buttons
function renderPhrases(phrases) {
    const tabsContent = document.getElementById('tabsContent');
    if (!tabsContent) return;

    if (phrases.length === 0) {
        tabsContent.innerHTML = '<p style="text-align: center; color: #6b7280; padding: 2rem;">لا توجد جمل متاحة في هذا التصنيف</p>';
        return;
    }

    const grid = document.createElement('div');
    grid.className = 'phrase-grid';

    phrases.forEach(phrase => {
        const btn = document.createElement('button');
        btn.className = 'phrase-btn';
        btn.textContent = phrase.title_ar;
        btn.title = phrase.keywords || phrase.title_ar;

        btn.addEventListener('click', function () {
            playPhrase(phrase);
        });

        grid.appendChild(btn);
    });

    tabsContent.innerHTML = '';
    tabsContent.appendChild(grid);
}

// Play a phrase animation
function playPhrase(phrase) {
    if (avatarController) {
        avatarController.playAnimation(phrase.animation_file, phrase.title_ar);

        // Visual feedback on button
        const btn = event.target;
        if (btn) {
            btn.style.transform = 'scale(0.95)';
            setTimeout(() => {
                btn.style.transform = '';
            }, 150);
        }

        console.log(`▶️ Playing: ${phrase.title_ar}`);
    } else {
        showError('الشخصية ثلاثية الأبعاد لم يتم تحميلها بعد');
    }
}

// Setup event listeners
function setupEventListeners() {
    // Search functionality
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');

    if (searchBtn && searchInput) {
        // Search on button click
        searchBtn.addEventListener('click', performSearch);

        // Search on Enter key
        searchInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });

        // Clear results when input is empty
        searchInput.addEventListener('input', function () {
            if (this.value.trim().length === 0) {
                hideSearchResults();
            }
        });
    }

    // Fullscreen button
    const fullscreenBtn = document.getElementById('fullscreenBtn');
    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', toggleFullscreen);
    }
}

// Perform search
async function performSearch() {
    const searchInput = document.getElementById('searchInput');
    const query = searchInput.value.trim();

    if (query.length === 0) {
        hideSearchResults();
        return;
    }

    if (isAPIConnected) {
        // Search via API
        try {
            const response = await fetch(`${config.apiEndpoints.search}?q=${encodeURIComponent(query)}`);
            const data = await response.json();

            if (data.success) {
                displaySearchResults(data.data, query);
            } else {
                showNoResults();
            }
        } catch (error) {
            console.error('Search error:', error);
            performDemoSearch(query);
        }
    } else {
        // Demo search (local)
        performDemoSearch(query);
    }
}

// Demo search in local data
function performDemoSearch(query) {
    const allPhrases = [];

    // Collect all demo phrases
    Object.keys(demoPhrases).forEach(catId => {
        const catPhrases = demoPhrases[catId].map(p => ({
            ...p,
            category_name: categories.find(c => c.id == catId)?.name_ar || '',
            category_icon: categories.find(c => c.id == catId)?.icon || ''
        }));
        allPhrases.push(...catPhrases);
    });

    // Simple search
    const results = allPhrases.filter(p =>
        p.title_ar.includes(query) ||
        p.title_ar.toLowerCase().includes(query.toLowerCase())
    );

    if (results.length > 0) {
        displaySearchResults(results, query);
    } else {
        showNoResults();
    }
}

// Display search results
function displaySearchResults(results, query) {
    const searchResults = document.getElementById('searchResults');
    if (!searchResults) return;

    if (results.length === 0) {
        showNoResults();
        return;
    }

    searchResults.innerHTML = '';
    searchResults.style.display = 'block';

    // Add header
    const header = document.createElement('div');
    header.style.padding = '0.5rem';
    header.style.fontWeight = '600';
    header.style.color = '#667eea';
    header.textContent = `نتائج البحث (${results.length}):`;
    searchResults.appendChild(header);

    results.forEach(result => {
        const item = document.createElement('div');
        item.className = 'search-result-item';

        const infoDiv = document.createElement('div');
        infoDiv.innerHTML = `
            <strong>${result.title_ar}</strong>
            ${result.category_name ? `<br><small style="opacity: 0.7;">${result.category_icon} ${result.category_name}</small>` : ''}
        `;

        const playIcon = document.createElement('span');
        playIcon.textContent = '▶';
        playIcon.style.fontSize = '1.2em';

        item.appendChild(infoDiv);
        item.appendChild(playIcon);

        item.addEventListener('click', function () {
            playPhrase(result);
            document.getElementById('searchInput').value = '';
            hideSearchResults();
        });

        searchResults.appendChild(item);
    });
}

// Hide search results
function hideSearchResults() {
    const searchResults = document.getElementById('searchResults');
    if (searchResults) {
        searchResults.style.display = 'none';
        searchResults.innerHTML = '';
    }
}

// Show no results message
function showNoResults() {
    const searchResults = document.getElementById('searchResults');
    if (searchResults) {
        searchResults.innerHTML = '<div style="padding: 1.5rem; text-align: center; color: #6b7280;">❌ لم يتم العثور على نتائج<br><small>جرب كلمات بحث مختلفة</small></div>';
        searchResults.style.display = 'block';
    }
}

// Feedback buttons (for deaf citizen responses)
window.playFeedback = function (type) {
    const feedbackPhrases = {
        'yes': { title_ar: 'نعم', animation_file: 'yes.glb' },
        'no': { title_ar: 'لا', animation_file: 'no.glb' },
        'help': { title_ar: 'لم أفهم، أعد من فضلك', animation_file: 'help.glb' }
    };

    if (feedbackPhrases[type]) {
        playPhrase(feedbackPhrases[type]);
    }
};

// Toggle fullscreen
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

// Show info message
function showInfoMessage(message) {
    const subtitleText = document.getElementById('subtitleText');
    if (subtitleText) {
        const originalText = subtitleText.textContent;
        subtitleText.textContent = message;
        subtitleText.style.color = '#f59e0b';

        setTimeout(() => {
            subtitleText.textContent = originalText;
            subtitleText.style.color = '';
        }, 4000);
    }
}

// Error handling
function showError(message) {
    console.error('❌', message);
    alert(message);
}
