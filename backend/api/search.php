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

    // Get search query from GET or POST
    $searchQuery = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);
        $searchQuery = isset($input['query']) ? trim($input['query']) : '';
    } else {
        $searchQuery = isset($_GET['q']) ? trim($_GET['q']) : '';
    }

    if (empty($searchQuery)) {
        echo json_encode([
            'success' => false,
            'message' => 'Search query is required'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // Smart search using keywords field (as suggested in user's technical tips)
    // Search in title_ar AND keywords for better results
    $stmt = $db->prepare("
        SELECT 
            p.id,
            p.title_ar,
            p.animation_file,
            p.duration,
            c.name_ar as category_name,
            c.icon as category_icon,
            CASE 
                WHEN p.title_ar LIKE :exact_query THEN 3
                WHEN p.keywords LIKE :exact_query THEN 2
                ELSE 1
            END as relevance_score
        FROM sign_phrases p
        JOIN sign_categories c ON p.sign_category_id = c.id
        WHERE p.is_active = 1
        AND (
            p.title_ar LIKE :search_query
            OR p.keywords LIKE :search_query
        )
        ORDER BY relevance_score DESC, p.usage_count DESC
        LIMIT 10
    ");

    $likeQuery = '%' . $searchQuery . '%';
    $exactQuery = $searchQuery;

    $stmt->execute([
        'search_query' => $likeQuery,
        'exact_query' => $exactQuery
    ]);

    $results = $stmt->fetchAll();

    // Update usage count for found phrases
    if (!empty($results)) {
        $phraseIds = array_column($results, 'id');
        $placeholders = implode(',', array_fill(0, count($phraseIds), '?'));
        $updateStmt = $db->prepare("UPDATE sign_phrases SET usage_count = usage_count + 1 WHERE id IN ($placeholders)");
        $updateStmt->execute($phraseIds);
    }

    echo json_encode([
        'success' => true,
        'query' => $searchQuery,
        'data' => $results,
        'total' => count($results)
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Search error: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
