<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once '../config/database.php';

try {
    $db = Database::getInstance()->getConnection();

    // Get all categories with their phrases count
    $stmt = $db->query("
        SELECT 
            c.id,
            c.name_ar,
            c.name_en,
            c.icon,
            c.sort_order,
            COUNT(p.id) as phrases_count
        FROM sign_categories c
        LEFT JOIN sign_phrases p ON c.id = p.sign_category_id AND p.is_active = 1
        GROUP BY c.id
        ORDER BY c.sort_order ASC
    ");

    $categories = $stmt->fetchAll();

    echo json_encode([
        'success' => true,
        'data' => $categories,
        'total' => count($categories)
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error fetching categories: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
