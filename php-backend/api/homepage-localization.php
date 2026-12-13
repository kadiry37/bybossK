<?php
function localizedHomepageText(array $settings, string $lang): array {
    $defaults = json_decode(file_get_contents(__DIR__ . '/homepage-text.json'), true, 512, JSON_THROW_ON_ERROR);
    $locales = json_decode(file_get_contents(__DIR__ . '/homepage-text-locales.json'), true, 512, JSON_THROW_ON_ERROR);
    $translations = $locales[$lang] ?? [];
    $result = [];
    foreach ($defaults as $key => $default) {
        $master = $settings['homepage_' . $key] ?? $default;
        if ($lang === 'tr') { $result[$key] = $master; continue; }
        $translated = $settings['homepage_' . $key . '_' . $lang] ?? '';
        // Always preserve master statistics; translate their known units, not their numbers.
        if (preg_match('/^stat[1-4]Value$/', $key)) {
            if ($master === $default) { $result[$key] = $translations[$key] ?? $master; continue; }
            $result[$key] = $lang === 'en'
                ? str_replace(['Yıl', 'Şehir', "'dan Beri", "'den Beri"], ['Years', 'Cities', ' since', ' since'], $master)
                : str_replace(['Yıl', 'Şehir', "'dan Beri", "'den Beri"], ['سنة', 'مدينة', ' منذ', ' منذ'], $master);
            continue;
        }
        $result[$key] = $translated !== '' ? $translated : ($master === $default ? ($translations[$key] ?? $master) : $master);
    }
    return $result;
}
