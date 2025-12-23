// رابط جلب البيانات من Google Sheet
const SHEET_URL = "https://opensheet.elk.sh/1tOPjviAu4dxu83HUf8rHO27PcjeVnIUdm3a_CaYlVQk/Sheet1";

// دالة لجلب المنتجات (للصفحات المختلفة)
async function fetchProducts() {
    try {
        // أولاً: تحقق من المنتجات المحلية (من لوحة التحكم)
        const localProducts = getLocalProducts();
        if (localProducts.length > 0) {
            console.log('جاري استخدام المنتجات المحلية:', localProducts.length);
            return localProducts;
        }
        
        // ثانياً: إذا لا توجد منتجات محلية، جلب من Google Sheet
        console.log('لا توجد منتجات محلية، جاري التحميل من Google Sheet...');
        const response = await fetch(SHEET_URL);
        if (!response.ok) {
            throw new Error('فشل في جلب البيانات من Google Sheet');
        }
        
        const products = await response.json();
        console.log('تم تحميل المنتجات من Google Sheet:', products.length);
        return products;
        
    } catch (error) {
        console.error('خطأ في جلب المنتجات:', error);
        
        // استخدام بيانات وهمية كحل أخير
        return getSampleProducts();
    }
}

// دالة جلب المنتجات من التخزين المحلي (من لوحة التحكم)
function getLocalProducts() {
    try {
        const products = JSON.parse(localStorage.getItem('qitaf_admin_products')) || [];
        console.log('المنتجات المحلية الموجودة:', products.length);
        
        // تحويل التنسيق إذا لزم الأمر
        return products.map(product => ({
            id: product.id || product.ID || '',
            name: product.name || product.اسم || '',
            price: parseFloat(product.price) || parseFloat(product.سعر) || 0,
            type: product.type || product.نوع || 'حبوب',
            description: product.description || product.وصف || '',
            image_url: product.image_url || product.صورة || product.image || '',
            category: product.category || product.فئة || '',
            is_available: product.is_available || product.حالة || 'نعم'
        }));
    } catch (error) {
        console.error('خطأ في قراءة المنتجات المحلية:', error);
        return [];
    }
}

// دالة لجلب منتجات عينة (احتياطية)
function getSampleProducts() {
    return [
        {
            id: "1",
            name: "حبوب إثيوبيا يرجاشيف",
            price: 18,
            type: "حبوب",
            description: "نكهات زهرية وحمضية لطيفة",
            image_url: "https://images.unsplash.com/photo-1587734195503-904137cec4a6?w=400",
            category: "إثيوبيا",
            is_available: "نعم"
        },
        {
            id: "2",
            name: "إبريق V60 زجاج",
            price: 35,
            type: "أدوات",
            description: "إبريق التقطير الأشهر",
            image_url: "https://images.unsplash.com/photo-1561047029-3000c68339ca?w=400",
            category: "أدوات تحضير",
            is_available: "نعم"
        }
    ];
}

// دالة للعرض الأولي عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    // تحديث عدد العناصر في السلة
    updateCartCount();
    
    // إضافة تأثيرات تفاعلية
    addHoverEffects();
});

// تحديث عداد السلة
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('qitafCart')) || [];
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    
    // تحديث العداد في الهيدر
    const cartLinks = document.querySelectorAll('a[href="cart.html"]');
    cartLinks.forEach(link => {
        if (cartCount > 0) {
            let counter = link.querySelector('.cart-counter');
            if (!counter) {
                counter = document.createElement('span');
                counter.className = 'cart-counter';
                link.appendChild(counter);
            }
            counter.textContent = `(${cartCount})`;
        } else {
            const counter = link.querySelector('.cart-counter');
            if (counter) counter.remove();
        }
    });
}
document.addEventListener("DOMContentLoaded", function () {
    const params = new URLSearchParams(window.location.search);
    const selectedType = params.get("type");

    if (!selectedType) return;

    const products = document.querySelectorAll(".product-card");

    products.forEach(product => {
        if (product.dataset.type !== selectedType) {
            product.style.display = "none";
        }
    });
});


// إضافة تأثيرات تفاعلية
function addHoverEffects() {
    // تأثير للكروت
    const cards = document.querySelectorAll('.category-card, .feature-card, .testimonial-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

// إظهار رسالة نجاح
function showMessage(message, type = 'success') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background-color: ${type === 'success' ? '#8a9b6e' : '#e74c3c'};
        color: white;
        border-radius: 8px;
        z-index: 9999;
        animation: slideIn 0.3s ease;
        font-family: 'Noto Sans Arabic', sans-serif;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    
    document.body.appendChild(messageDiv);
    
    // إضافة الأنيميشن إذا لم تكن موجودة
    if (!document.querySelector('#message-animations')) {
        const style = document.createElement('style');
        style.id = 'message-animations';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    setTimeout(() => {
        messageDiv.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => messageDiv.remove(), 300);
    }, 3000);
}

// دالة تحويل البيانات للمتجر
function formatProductsForStore(products) {
    return products.map(product => {
        // التأكد من أن كل الحقول موجودة
        return {
            id: product.id || '',
            name: product.name || '',
            price: parseFloat(product.price) || 0,
            type: product.type || 'حبوب',
            description: product.description || '',
            image_url: product.image_url || product.image || '',
            category: product.category || '',
            is_available: product.is_available || 'نعم'
        };
    }).filter(product => product.name && product.price > 0); // تصفية المنتجات غير صالحة
}
