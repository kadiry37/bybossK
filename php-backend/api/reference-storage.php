<?php

function initializeReferences(PDO $db): void {
// Tablo yoksa oluştur
    $db->exec("CREATE TABLE IF NOT EXISTS `references_list` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name_tr` varchar(255) DEFAULT NULL,
  `name_en` varchar(255) DEFAULT NULL,
  `name_ar` varchar(255) DEFAULT NULL,
  `description_tr` text DEFAULT NULL,
  `description_en` text DEFAULT NULL,
  `description_ar` text DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `website_url` varchar(255) DEFAULT NULL,
  `sort_order` int(11) DEFAULT 0,
  `status` tinyint(1) DEFAULT 1,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");

    $db->beginTransaction();
    try {
        $marker = $db->prepare("INSERT IGNORE INTO settings (setting_key, setting_value, setting_group) VALUES (?, '1', 'references')");
        $marker->execute(['homepage_references_imported']);
        if ($marker->rowCount()) {
            $defaults = json_decode(file_get_contents(__DIR__ . '/reference-defaults.json'), true, 512, JSON_THROW_ON_ERROR);
            $existing = $db->prepare("SELECT id FROM references_list WHERE name_tr = ? OR website_url = ? LIMIT 1");
            $insert = $db->prepare("INSERT INTO references_list (name_tr, description_tr, image, website_url, sort_order, status) VALUES (?, ?, ?, ?, ?, 1)");
            $fill = $db->prepare("UPDATE references_list SET image = COALESCE(NULLIF(image, ''), ?), description_tr = COALESCE(NULLIF(description_tr, ''), ?) WHERE id = ?");
            foreach ($defaults as $position => $item) {
                $existing->execute([$item['name'], $item['url']]);
                $id = $existing->fetchColumn();
                if ($id) {
                    $fill->execute([$item['image'], $item['description'], $id]);
                } else {
                    $insert->execute([$item['name'], $item['description'], $item['image'], $item['url'], $position]);
                }
            }
        }
        $db->commit();
    } catch (Throwable $error) {
        $db->rollBack();
        throw $error;
    }
}
