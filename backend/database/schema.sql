-- Hamzat Wasl Database Schema
-- Create Database
CREATE DATABASE IF NOT EXISTS hamzat_wasl CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hamzat_wasl;

-- Categories Table (عام، مستندات، ماليات)
CREATE TABLE IF NOT EXISTS sign_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name_ar VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL,
    icon VARCHAR(50) DEFAULT NULL,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sign Phrases Table (with keywords field for smart search)
CREATE TABLE IF NOT EXISTS sign_phrases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sign_category_id INT NOT NULL,
    title_ar VARCHAR(255) NOT NULL,
    animation_file VARCHAR(255) NOT NULL,
    keywords TEXT NULL COMMENT 'كلمات دلالية للبحث الذكي',
    duration FLOAT DEFAULT 2.0 COMMENT 'مدة الحركة بالثواني',
    is_active BOOLEAN DEFAULT TRUE,
    usage_count INT DEFAULT 0 COMMENT 'عداد الاستخدام للإحصائيات',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (sign_category_id) REFERENCES sign_categories(id) ON DELETE CASCADE,
    INDEX idx_keywords (keywords(100)),
    INDEX idx_category (sign_category_id),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Categories
INSERT INTO sign_categories (name_ar, name_en, icon, sort_order) VALUES
('عام', 'General', '💬', 1),
('المستندات', 'Documents', '📄', 2),
('الماليات', 'Financial', '💰', 3);

-- Insert Common Phrases
-- Category 1: عام (General)
INSERT INTO sign_phrases (sign_category_id, title_ar, animation_file, keywords, duration) VALUES
(1, 'أهلاً بك', 'welcome.glb', 'أهلا, مرحبا, أهلا بك, مرحبا بك, تحية', 2.5),
(1, 'تفضل بالجلوس', 'sit_down.glb', 'اجلس, تفضل, جلوس, اقعد', 2.0),
(1, 'انتظر قليلاً', 'wait.glb', 'انتظر, استنى, لحظة, دقيقة', 2.0),
(1, 'شكراً لك', 'thank_you.glb', 'شكرا, شكرا لك, متشكر, thanks', 1.5),
(1, 'من فضلك', 'please.glb', 'من فضلك, لو سمحت, رجاء', 1.5),
(1, 'نعم', 'yes.glb', 'نعم, أيوه, موافق, ok', 1.0),
(1, 'لا', 'no.glb', 'لا, لأ, غير موافق', 1.0),
(1, 'عفواً', 'sorry.glb', 'عفوا, آسف, معذرة', 1.5);

-- Category 2: المستندات (Documents)
INSERT INTO sign_phrases (sign_category_id, title_ar, animation_file, keywords, duration) VALUES
(2, 'هات البطاقة', 'give_card.glb', 'بطاقة, هوية, رقم قومي, بطاقة شخصية, كارت', 2.5),
(2, 'صورة شهادة الميلاد', 'birth_certificate.glb', 'شهادة ميلاد, ميلاد, شهادة, مولود', 3.0),
(2, 'التوقيع هنا', 'sign_here.glb', 'توقيع, وقع, امضاء, امضي هنا', 2.0),
(2, 'صورة ضوئية', 'photocopy.glb', 'صورة, نسخة, سكان, تصوير', 2.0),
(2, 'املأ الاستمارة', 'fill_form.glb', 'استمارة, نموذج, طلب, املأ, اكتب', 2.5),
(2, 'أحضر الأصل', 'bring_original.glb', 'أصل, مستند أصلي, الوثيقة الأصلية', 2.5);

-- Category 3: الماليات (Financial)
INSERT INTO sign_phrases (sign_category_id, title_ar, animation_file, keywords, duration) VALUES
(3, 'ادفع في الخزنة', 'pay_cashier.glb', 'دفع, خزنة, ادفع, كاشير, محاسب', 2.5),
(3, 'هات الفكة', 'bring_change.glb', 'فكة, صرف, باقي, فكة صغيرة', 2.0),
(3, 'المبلغ المطلوب', 'required_amount.glb', 'مبلغ, فلوس, مطلوب, قيمة', 2.5),
(3, 'استلم الإيصال', 'receive_receipt.glb', 'إيصال, وصل, استلام, فاتورة', 2.0),
(3, 'الدفع نقداً', 'cash_payment.glb', 'نقدي, كاش, فلوس, نقد', 2.0),
(3, 'بطاقة الائتمان', 'credit_card.glb', 'بطاقة, كريدت كارد, فيزا, ماستركارد', 2.0);
