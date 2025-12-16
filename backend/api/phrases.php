<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once '../config/database.php';

try {
    $db = Database::getInstance()->getConnection();

    // Get category_id from query parameter
    $categoryId = isset($_GET['category_id']) ? intval($_GET['category_id']) : 0;

    if ($categoryId > 0) {
        // Get phrases for specific category
        $stmt = $db->prepare("
            SELECT 
                id,
                title_ar,
                animation_file,
                keywords,
                duration,
                usage_count
            FROM sign_phrases
            WHERE sign_category_id = :category_id AND is_active = 1
            ORDER BY usage_count DESC, title_ar ASC
        ");
        $stmt->execute(['category_id' => $categoryId]);
    } else {
        // Get all active phrases
        $stmt = $db->query("
            SELECT 
                p.id,
                p.title_ar,
                p.animation_file,
                p.keywords,
                p.duration,
                p.usage_count,
                c.name_ar as category_name
            FROM sign_phrases p
            JOIN sign_categories c ON p.sign_category_id = c.id
            WHERE p.is_active = 1
            ORDER BY p.usage_count DESC, p.title_ar ASC
        ");
    }

    $phrases = $stmt->fetchAll();

    echo json_encode([
        'success' => true,
        'data' => $phrases,
        'total' => count($phrases)
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error fetching phrases: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
