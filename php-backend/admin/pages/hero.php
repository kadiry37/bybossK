<?php
$db = Database::getInstance()->getConnection();
$languages = ['tr' => 'Türkçe', 'en' => 'English', 'ar' => 'العربية'];

require_once __DIR__ . '/../../api/homepage-localization.php';
$homepageDefaults = json_decode(file_get_contents(__DIR__ . '/../../api/homepage-text.json'), true, 512, JSON_THROW_ON_ERROR);

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['save_hero'])) {
    foreach ($homepageDefaults as $key => $default) {
        $field = 'homepage_' . $key;
        if (isset($_POST[$field]) && is_string($_POST[$field])) {
            setSetting($field, trim($_POST[$field]), 'homepage');
        }
    }
    // The Turkish values remain authoritative for all four statistics.
    foreach (['en', 'ar'] as $code) {
        foreach ($homepageDefaults as $key => $default) {
            if (preg_match('/^stat[1-4]Value$/', $key)) continue;
            $field = 'homepage_' . $key . '_' . $code;
            if (isset($_POST[$field]) && is_string($_POST[$field])) {
                setSetting($field, trim($_POST[$field]), 'homepage');
            }
        }
    }
    // Kaydedilecek alanlar (Dil bazlı olanlar)
    $translatableFields = [
        'hero_title', 'hero_subtitle', 'hero_button_text',
        'stats_1_label', 'stats_2_label', 'stats_3_label'
    ];
    
    // Global alanlar
    $globalFields = [
        'hero_button_link', 'hero_video_url',
        'stats_1_value', 'stats_2_value', 'stats_3_value'
    ];

    // Global ayarları kaydet
    foreach ($globalFields as $f) {
        if (isset($_POST[$f])) {
            $group = (substr($f, 0, 6) === 'stats_') ? 'stats' : 'hero';
            setSetting($f, $_POST[$f], $group);
        }
    }

    // Dil bazlı ayarları kaydet
    foreach ($languages as $code => $name) {
        $suffix = ($code === 'tr') ? '' : '_' . $code;
        foreach ($translatableFields as $f) {
            $postKey = $f . $suffix;
            if (isset($_POST[$postKey])) {
                $group = (substr($f, 0, 6) === 'stats_') ? 'stats' : 'hero';
                setSetting($postKey, $_POST[$postKey], $group);
            }
        }
    }
    
    // Görsel yükleme
    for ($i = 1; $i <= 6; $i++) {
        $fileKey = "hero_image_{$i}";
        if (isset($_FILES[$fileKey]) && !empty($_FILES[$fileKey]['name'])) {
            $result = handleUpload($_FILES[$fileKey], 'hero');
            if (isset($result['url'])) {
                setSetting($fileKey, $result['url'], 'hero');
            }
        }
    }
    
    setFlash('success', 'Hero bölümü tüm diller için güncellendi.');
    if (function_exists('trigger_github_build')) trigger_github_build();
    header('Location: ?page=hero');
    exit;
}

$s = getSettings();
?>

<style>
    .hero-admin-grid { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 1.5rem; }
    .hero-admin-grid summary { cursor: pointer; padding-block: .5rem; }
    @media (max-width: 860px) { .hero-admin-grid { grid-template-columns: minmax(0, 1fr); } }
</style>
<form method="POST" enctype="multipart/form-data">
    <h1 class="text-2xl font-bold text-white mb-6">Hero Bölümü Yönetimi</h1>
    <div class="hero-admin-grid">
        <div>
            <div class="card mb-6">
                <div class="card-header">Yayındaki Türkçe Ana Sayfa</div>
                <?php
                $homepageLabels = [
                    'eyebrow' => 'Üst etiket', 'titleGold' => 'Başlık (altın)', 'titleSilver' => 'Başlık (gümüş)',
                    'subtitle' => 'Açıklama', 'buttonText' => 'Ana buton', 'secondaryText' => 'İkinci buton',
                    'projectTitle' => 'Alt çağrı bandı başlığı', 'projectDescription' => 'Alt çağrı bandı açıklaması',
                    'projectWhatsapp' => 'Alt çağrı bandı WhatsApp butonu', 'projectDirections' => 'Yol tarifi butonu',
                    'clipTitle' => 'Deck klips kutusu başlığı', 'clipDescription' => 'Deck klips kutusu açıklaması',
                    'clipButton' => 'Deck klips WhatsApp butonu', 'customTitle' => 'Özel üretim kutusu başlığı',
                    'customDescription' => 'Özel üretim kutusu açıklaması', 'customButton' => 'Özel üretim WhatsApp butonu',
                    'customAppointment' => 'Keşif butonu', 'whatsappMessage' => 'Sabit WhatsApp karşılama mesajı',
                ];
                for ($i = 1; $i <= 4; $i++) {
                    $homepageLabels["stat{$i}Value"] = "İstatistik {$i} değeri";
                    $homepageLabels["stat{$i}Label"] = "İstatistik {$i} açıklaması";
                }
                foreach ($homepageLabels as $key => $label):
                    $field = 'homepage_' . $key;
                ?>
                    <div class="form-group">
                        <label class="form-label" for="<?= $field ?>"><?= htmlspecialchars($label) ?></label>
                        <textarea id="<?= $field ?>" name="<?= $field ?>" class="form-textarea" rows="<?= $key === 'subtitle' || substr($key, -11) === 'Description' || $key === 'whatsappMessage' ? 3 : 1 ?>"><?= htmlspecialchars($s[$field] ?? $homepageDefaults[$key]) ?></textarea>
                    </div>
                <?php endforeach; ?>
            </div>

            <div class="card mb-6">
                <div class="card-header">İngilizce ve Arapça Ana Sayfa</div>
                <p class="text-gray-400 mb-4">Türkçe ana sayfanın düzeni her dilde aynıdır. Dört istatistik değeri Türkçe ana sayfadan alınır; açıklamaları ve diğer metinleri her dilde ayrı düzenleyebilirsiniz. Boş bıraktığınız alanlarda varsayılan çeviri kullanılır.</p>
                <?php foreach (['en' => 'English', 'ar' => 'العربية'] as $code => $name):
                    $translated = localizedHomepageText($s, $code);
                ?>
                    <details dir="<?= $code === 'ar' ? 'rtl' : 'ltr' ?>">
                        <summary><?= htmlspecialchars($name) ?></summary>
                        <?php foreach ($homepageLabels as $key => $label):
                            $field = 'homepage_' . $key . '_' . $code;
                            $shared = preg_match('/^stat[1-4]Value$/', $key);
                        ?>
                            <div class="form-group">
                                <label class="form-label" for="<?= $field ?>"><?= htmlspecialchars($label) ?><?= $shared ? ' (Türkçe ile ortak)' : '' ?></label>
                                <textarea id="<?= $field ?>" <?= $shared ? 'readonly' : 'name="' . $field . '"' ?> class="form-textarea" rows="<?= $key === 'subtitle' || substr($key, -11) === 'Description' || $key === 'whatsappMessage' ? 3 : 1 ?>"><?= htmlspecialchars($translated[$key] ?? '', ENT_QUOTES, 'UTF-8') ?></textarea>
                            </div>
                        <?php endforeach; ?>
                    </details>
                <?php endforeach; ?>
            </div>

            <!-- Hero Content Card -->
            <div class="card mb-6">
                <div class="card-header border-b border-gray-800 mb-4 pb-2">Eski Hero İçeriği (arşiv ayarları)</div>
                
                <?php foreach ($languages as $code => $name): 
                    $suffix = ($code === 'tr') ? '' : '_' . $code;
                ?>
                <details dir="<?= $code === 'ar' ? 'rtl' : 'ltr' ?>">
                    <summary><?= htmlspecialchars($name) ?></summary>
                    <div class="form-group">
                        <label class="form-label">Başlık (<?php echo $name; ?>)</label>
                        <input type="text" name="hero_title<?php echo $suffix; ?>" class="form-input" value="<?php echo htmlspecialchars($s['hero_title' . $suffix] ?? ''); ?>">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Alt Başlık (<?php echo $name; ?>)</label>
                        <textarea name="hero_subtitle<?php echo $suffix; ?>" class="form-textarea" rows="3"><?php echo htmlspecialchars($s['hero_subtitle' . $suffix] ?? ''); ?></textarea>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Buton Yazısı (<?php echo $name; ?>)</label>
                        <input type="text" name="hero_button_text<?php echo $suffix; ?>" class="form-input" value="<?php echo htmlspecialchars($s['hero_button_text' . $suffix] ?? ''); ?>">
                    </div>
                </details>
                <?php endforeach; ?>

                <div class="form-group pt-4 border-t border-gray-800">
                    <label class="form-label">Buton Linki (Global)</label>
                    <input type="text" name="hero_button_link" class="form-input" value="<?php echo htmlspecialchars($s['hero_button_link'] ?? ''); ?>" placeholder="/urunler">
                </div>
                <div class="form-group">
                    <label class="form-label">🎬 YouTube Video URL (Global)</label>
                    <input type="text" name="hero_video_url" class="form-input" value="<?php echo htmlspecialchars($s['hero_video_url'] ?? ''); ?>" placeholder="https://www.youtube.com/watch?v=...">
                </div>
            </div>

            <!-- Stats Card -->
            <div class="card">
                <div class="card-header border-b border-gray-800 mb-4 pb-2">📊 Eski İstatistikler (arşiv ayarları)</div>
                <?php for ($i = 1; $i <= 3; $i++): ?>
                    <div style="display:grid; grid-template-columns: 1fr 2fr; gap:1rem; margin-bottom:1.5rem;">
                        <div class="form-group">
                            <label class="form-label">İstatistik <?php echo $i; ?> - Değer</label>
                            <input type="text" name="stats_<?php echo $i; ?>_value" class="form-input" value="<?php echo htmlspecialchars($s["stats_{$i}_value"] ?? ''); ?>">
                        </div>
                        <div class="form-group">
                            <?php foreach ($languages as $code => $name): 
                                $suffix = ($code === 'tr') ? '' : '_' . $code;
                            ?>
                            <details>
                                <summary><?= htmlspecialchars($name) ?></summary>
                                <label class="form-label">Etiket (<?php echo $name; ?>)</label>
                                <input type="text" name="stats_<?php echo $i; ?>_label<?php echo $suffix; ?>" class="form-input" value="<?php echo htmlspecialchars($s["stats_{$i}_label" . $suffix] ?? ''); ?>">
                            </details>
                            <?php endforeach; ?>
                        </div>
                    </div>
                <?php endfor; ?>
            </div>
        </div>

        <!-- Sidebar (Images & Save) -->
        <div>
            <div class="card mb-6">
                <div class="card-header border-b border-gray-800 mb-4 pb-2">🖼️ Hero Görselleri</div>
                <?php for ($i = 1; $i <= 6; $i++): ?>
                    <div class="form-group mb-4">
                        <label class="form-label">Görsel <?php echo $i; ?></label>
                        <input type="file" name="hero_image_<?php echo $i; ?>" class="form-input" accept="image/*" onchange="previewImage(this, 'hero-img-<?php echo $i; ?>')">
                        <?php if (!empty($s["hero_image_{$i}"])): ?>
                            <img id="hero-img-<?php echo $i; ?>" src="<?php echo htmlspecialchars($s["hero_image_{$i}"]); ?>" class="mt-2 rounded-lg border border-gray-800 w-full">
                        <?php endif; ?>
                    </div>
                <?php endfor; ?>
            </div>
            <!-- Sticky Action Bar -->
            <div class="sticky-action-bar">
                <button type="submit" name="save_hero" class="btn btn-gold px-8 py-3 text-base font-bold shadow-lg">💾 Değişiklikleri Kaydet</button>
            </div>
        </div>
    </div>
</form>
